'use client';

import { formatRupees } from '@asms/shared';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeftIcon, ChevronRightIcon, CircleCheckIcon, ListChecksIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/components/app-shell';
import { InlineReasons } from '@/components/confirm-with-reason-dialog';
import { TablePagination } from '@/components/data-table';
import { EmptyState, ErrorState, isPermissionDenied, NoPermissionState } from '@/components/page-states';
import { tabClass } from '@/components/area-tabs';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { unwrap } from '@/lib/api/client';
import { approvalsApi } from '@/lib/api/school-approvals-contract';
import { cn } from '@/lib/utils';
import { KIND_ORDER, KINDS, KindSheet, rowsFrom, RowBadges, type Kind } from './approval-kinds';

const approvalsKey = ['school', 'approvals'] as const;

/**
 * The All tab merges each kind's oldest ALL_LIMIT (the API's page cap; result sheets page by ten)
 * in the browser, oldest first, and pages through them by ALL_PAGE. Every request the merge holds
 * is in its exact place; anything older than the cap in a kind that holds more is not, so past the
 * cap the footer sends the reader to that kind's tab, which pages on the server.
 */
const ALL_LIMIT = 50;
const ALL_PAGE = 25;

/** How long a request has waited: "40 min", "9 hours", "5 days". */
function waited(since: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(since)) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

/**
 * The Approvals inbox (mockups/approvals.html, approved 2026-11-02): what is waiting for the
 * user's decision, oldest first, one tab per kind they may decide (GET /me/approvals answers only
 * those). A row opens a sheet with its evidence and the queue page's own decision; after a
 * decision the sheet moves to the next request. A request the user made, or about them (`mine`),
 * shows why and no decision. No bulk approve: every decision needs its evidence seen.
 */
export function ApprovalsBoard() {
  return (
    <>
      <PageHeader
        icon={ListChecksIcon}
        title="Approvals"
        description="What is waiting for your decision, oldest first. Open a request to see its evidence and decide."
      />
      <Inbox />
    </>
  );
}

function Inbox() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Kind | 'all'>('all');
  const [page, setPage] = useState(1);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const lastIndex = useRef(0);
  const [now] = useState(() => Date.now());

  const overview = useQuery({
    queryKey: [...approvalsKey, 'inbox', ALL_LIMIT],
    queryFn: () => unwrap(approvalsApi.GET('/api/v1/me/approvals', { params: { query: { limit: ALL_LIMIT } } })),
    staleTime: 0,
  });
  const kind = tab === 'all' ? null : tab;
  const kindPage = useQuery({
    queryKey: [...approvalsKey, 'inbox', kind, page],
    queryFn: () =>
      unwrap(
        approvalsApi.GET('/api/v1/me/approvals', {
          params: { query: { kind: kind ?? undefined, page, limit: kind ? KINDS[kind].pageSize : ALL_PAGE } },
        }),
      ),
    enabled: kind !== null,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  const tabs = KIND_ORDER.filter((k) => overview.data?.[k] !== undefined);
  const allRows = overview.data ? rowsFrom(overview.data) : [];
  const allCount = tabs.reduce((sum, k) => sum + (overview.data?.[k]?.count ?? 0), 0);
  const kindRows = kind && kindPage.data && !kindPage.isPlaceholderData ? rowsFrom(kindPage.data, kind) : [];
  const pageSize = kind ? KINDS[kind].pageSize : ALL_PAGE;
  const rows = kind ? kindRows : allRows.slice((page - 1) * ALL_PAGE, page * ALL_PAGE);
  // The sheet steps through what the tab holds: the whole merge on All, the page on a kind.
  const navRows = kind ? kindRows : allRows;
  const active = kind ? kindPage : overview;
  const loading = active.isPending || (kind !== null && kindPage.isPlaceholderData);
  const total = kind ? (kindPage.data?.[kind]?.count ?? 0) : allCount;

  const openIndex = openKey === null ? -1 : navRows.findIndex((r) => r.key === openKey);
  const openRow = openIndex >= 0 ? navRows[openIndex] : undefined;
  const fetching = overview.isFetching || kindPage.isFetching;

  // After a decision the inbox reads again; the decided request leaves it, and the sheet moves to
  // the one now in its place (or closes when none is left).
  useEffect(() => {
    if (openKey === null) return;
    if (openIndex >= 0) {
      lastIndex.current = openIndex;
      return;
    }
    if (fetching) return;
    const next = navRows[Math.min(lastIndex.current, navRows.length - 1)];
    setOpenKey(next ? next.key : null);
  }, [openKey, openIndex, fetching, navRows]);

  const step = (by: number) => {
    const next = navRows[openIndex + by];
    if (next) setOpenKey(next.key);
  };
  // J / K step through the requests while the sheet is open (not while typing a reason).
  useEffect(() => {
    if (openKey === null) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === 'j') step(1);
      else if (event.key === 'k') step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const choose = (next: Kind | 'all') => {
    setTab(next);
    setPage(1);
    setOpenKey(null);
  };
  const refresh = () => void queryClient.invalidateQueries({ queryKey: approvalsKey });

  if (overview.error) {
    return (
      <div className="overflow-hidden rounded-xl bg-card shadow-card">
        {isPermissionDenied(overview.error) ? <NoPermissionState /> : <ErrorState error={overview.error} onRetry={() => void overview.refetch()} />}
      </div>
    );
  }
  if (overview.data && tabs.length === 0) {
    return (
      <div className="overflow-hidden rounded-xl bg-card shadow-card">
        <EmptyState
          title="Nothing for you to approve"
          description="Deposit slips, cash handovers, expenses, concessions, leave, result sheets, mark corrections, documents and attendance disputes come here for those who decide them."
        />
      </div>
    );
  }

  const columns = kind ? 5 : 6;
  return (
    <>
      <div className="overflow-hidden rounded-xl bg-card shadow-card" data-testid="approvals.inbox">
        <div className="border-b border-border-secondary">
          <div role="group" aria-label="Kind of request" className="flex min-h-11 items-center gap-0.5 overflow-x-auto px-2 py-1.5">
            {(['all', ...tabs] as const).map((k) => {
              const count = k === 'all' ? allCount : (overview.data?.[k]?.count ?? 0);
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={tab === k}
                  onClick={() => choose(k)}
                  className={cn(tabClass(tab === k), 'gap-1.5')}
                  data-testid={`approvals.tab.${k}`}
                >
                  {k === 'all' ? 'All' : KINDS[k].tab}
                  {/* An empty kind keeps its tab, without a count. */}
                  {(k === 'all' || count > 0) && overview.data && (
                    <span className="rounded-lg bg-fill-tertiary px-1.5 text-xs text-text-secondary" data-testid={`approvals.tab.${k}.count`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <Table aria-busy={loading}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Request</TableHead>
              {!kind && <TableHead className="max-sm:hidden">Type</TableHead>}
              <TableHead className="max-sm:hidden">Details</TableHead>
              <TableHead className="max-sm:hidden">Asked by</TableHead>
              <TableHead className="text-right max-sm:hidden">Waiting</TableHead>
              <TableHead className="text-right max-sm:hidden">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 6 }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {Array.from({ length: columns }, (_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns} className="h-30 text-center whitespace-normal">
                  <p className="flex items-center justify-center gap-2 font-semibold">
                    <CircleCheckIcon className="size-4 text-icon" aria-hidden="true" />
                    All caught up
                  </p>
                  <p className="text-sm text-text-secondary">Nothing here is waiting for your decision.</p>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.key}
                  tabIndex={0}
                  aria-label={`Open ${KINDS[row.kind].one}: ${row.title}`}
                  className={cn('cursor-pointer', row.key === openKey && 'bg-surface-selected')}
                  onClick={() => setOpenKey(row.key)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') setOpenKey(row.key);
                  }}
                  data-testid={`approvals.row.${row.key}`}
                >
                  <TableCell className="font-medium">
                    {row.title}
                    <RowBadges badges={row.badges} />
                  </TableCell>
                  {!kind && <TableCell className="text-text-secondary max-sm:hidden">{KINDS[row.kind].one}</TableCell>}
                  <TableCell className="max-w-80 truncate text-text-secondary max-sm:hidden">{row.details}</TableCell>
                  <TableCell className="max-sm:hidden">{row.by}</TableCell>
                  <TableCell className="text-right text-text-secondary tabular-nums max-sm:hidden">{waited(row.item.waitingSince, now)}</TableCell>
                  <TableCell className="text-right tabular-nums max-sm:hidden">
                    {row.amount === null ? <span className="text-text-secondary">—</span> : formatRupees(row.amount)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {!loading && (
          <TablePagination
            page={page}
            limit={pageSize}
            // All pages through the merge it holds; a kind pages on the server.
            total={kind ? total : allRows.length}
            loading={fetching}
            onPageChange={(next) => {
              setPage(next);
              setOpenKey(null);
            }}
          />
        )}
        {!kind && !loading && allCount > allRows.length && (
          <p className="border-t border-border-secondary px-4 py-2 text-xs text-text-secondary" data-testid="approvals.cap">
            {allCount} waiting; the oldest {allRows.length} are listed here. Open a tab to see the rest of that kind.
          </p>
        )}
      </div>

      <Sheet open={openRow !== undefined} onOpenChange={(open) => !open && setOpenKey(null)}>
        <SheetContent className="sm:w-[480px]" data-testid="approvals.sheet">
          {openRow && (
            <InlineReasons>
              <SheetHeader>
                <div className="flex items-center justify-between gap-2">
                  <SheetDescription className="text-xs font-medium">
                    {KINDS[openRow.kind].one} · {openIndex + 1 + (kind ? (page - 1) * pageSize : 0)} of {total}
                    {kind ? ` in ${KINDS[kind].tab}` : ' waiting'}
                  </SheetDescription>
                  <span className="flex">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="rounded-r-none"
                      aria-label="Previous request (K)"
                      disabled={openIndex <= 0}
                      onClick={() => step(-1)}
                    >
                      <ChevronLeftIcon />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="-ml-px rounded-l-none"
                      aria-label="Next request (J)"
                      disabled={openIndex >= navRows.length - 1}
                      onClick={() => step(1)}
                    >
                      <ChevronRightIcon />
                    </Button>
                  </span>
                </div>
                <SheetTitle className="flex flex-wrap items-center gap-y-1">
                  {openRow.title}
                  {openRow.amount !== null && ` · ${formatRupees(openRow.amount)}`}
                  <RowBadges badges={openRow.badges} />
                </SheetTitle>
              </SheetHeader>
              <KindSheet key={openRow.key} row={openRow} onDecided={refresh} />
            </InlineReasons>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

