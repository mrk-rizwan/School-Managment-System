'use client';

import { Capability, formatRupees } from '@asms/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmWithReasonDialog } from '@/components/confirm-with-reason-dialog';
import { FilterTabs } from '@/components/area-tabs';
import { DataTable, type DataTableFeatures, type RowAction, RowActions } from '@/components/data-table';
import { IndexToolbar } from '@/components/list-filters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { unwrap } from '@/lib/api/client';
import { ApiError, toastApiError } from '@/lib/api/errors';
import {
  chargesApi,
  type ConcessionDto,
  type ConcessionListQuery,
  type ConcessionStatus,
} from '@/lib/api/school-charges-contract';
import { formatDate } from '@/lib/format';
import { useListPage } from '@/lib/hooks';
import { useCapabilities } from '@/lib/school-session';
import { CONCESSION_STATUS_LABELS, feesKeys, formatMonth, useIsPrincipal } from '../_lib/fees-ui';

const LIMIT = 25;
const STATUS_TABS: { value: ConcessionStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Waiting for a decision' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'ended', label: 'Ended' },
];

/** `50%` or `Rs 1,000 per charge`. */
export const concessionTerms = (c: Pick<ConcessionDto, 'kind' | 'value'>) =>
  c.kind === 'percentage' ? `${c.value}%` : `${formatRupees(c.value)} per charge`;

/**
 * Concessions (slice 19, R182, R183): the principal's queue of requests, and every concession's
 * decision. The office requests from the student's Fees tab.
 */
export function ConcessionQueue() {
  const queryClient = useQueryClient();
  const { can } = useCapabilities();
  const principal = useIsPrincipal();
  const decide = can(Capability.CONCESSION_GRANT) && principal;
  const [status, setStatus] = useState<ConcessionStatus | ''>('requested');
  const [page, setPage] = useListPage([status]);
  const [approving, setApproving] = useState<ConcessionDto | null>(null);
  const [ending, setEnding] = useState<ConcessionDto | null>(null);

  const query: ConcessionListQuery = { page, limit: LIMIT, sort: status === 'requested' ? 'requestedAt' : '-requestedAt', ...(status && { status }) };
  const concessions = useQuery({
    queryKey: [...feesKeys.concessions, 'list', query],
    queryFn: () => unwrap(chargesApi.GET('/api/v1/concessions', { params: { query } })),
    placeholderData: keepPreviousData,
  });

  const done = (message: string, close: () => void) => {
    toast.success(message);
    void queryClient.invalidateQueries({ queryKey: feesKeys.all });
    close();
  };
  const failed = (error: unknown, close: () => void) => {
    toastApiError(error);
    if (error instanceof ApiError && error.status === 409) {
      void queryClient.invalidateQueries({ queryKey: feesKeys.concessions });
      close();
    }
  };
  const rejection = useConcessionReject();
  const startReject = rejection.start;
  const end = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      unwrap(chargesApi.POST('/api/v1/concessions/{id}/end', { params: { path: { id } }, body: { reason } })),
    onSuccess: (c) => done(`Concession for ${c.studentName} ended. Charges already raised are unchanged.`, () => setEnding(null)),
    onError: (error) => failed(error, () => setEnding(null)),
  });

  const columns = useMemo(() => {
    const column = createColumnHelper<DataTableFeatures, ConcessionDto>();
    return [
      column.accessor('studentName', {
        header: 'Student',
        cell: (info) => (
          <Link href={`/students/${info.row.original.studentId}`} className="flex flex-col hover:underline">
            <span className="font-medium">{info.getValue()}</span>
            <span className="text-xs text-muted-foreground">{info.row.original.className}</span>
          </Link>
        ),
      }),
      column.accessor('value', {
        header: 'Concession',
        cell: (info) => (
          <span className="flex flex-col">
            <span>{concessionTerms(info.row.original)}</span>
            <span className="text-xs text-muted-foreground">
              {info.row.original.heads.map((h) => h.name).join(', ')} from {formatMonth(info.row.original.effectiveFrom)}
            </span>
          </span>
        ),
      }),
      column.accessor('reason', { header: 'Reason', cell: (info) => <span className="line-clamp-2">{info.getValue()}</span> }),
      column.accessor('requestedAt', {
        header: 'Requested',
        cell: (info) => (
          <span className="flex flex-col">
            <span>{formatDate(info.getValue())}</span>
            <span className="text-xs text-muted-foreground">{info.row.original.requestedByName ?? ''}</span>
          </span>
        ),
      }),
      column.accessor('status', {
        header: 'Status',
        cell: (info) => (
          <span className="flex items-center gap-2">
            <Badge variant={info.getValue() === 'requested' ? 'default' : 'ghost'}>{CONCESSION_STATUS_LABELS[info.getValue()]}</Badge>
            {info.row.original.selfApproved && <Badge variant="outline">Self-approved</Badge>}
          </span>
        ),
      }),
      column.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: (info) => {
          const c = info.row.original;
          const actions: RowAction[] = [];
          if (decide && c.status === 'requested') {
            actions.push({ label: 'Approve…', onSelect: () => setApproving(c) });
            actions.push({ label: 'Reject', onSelect: () => startReject(c), destructive: true });
          }
          if (decide && c.status === 'approved') actions.push({ label: 'End', onSelect: () => setEnding(c), destructive: true });
          return <RowActions label={c.studentName} actions={actions} />;
        },
      }),
    ];
  }, [decide, startReject]);

  return (
    <>
      <DataTable
        toolbar={
          <IndexToolbar
            tabs={<FilterTabs label="Concession status" tabs={STATUS_TABS} value={status} onChange={setStatus} />}
          />
        }
        columns={columns}
        query={concessions}
        getRowId={(row) => row.id}
        page={page}
        limit={LIMIT}
        onPageChange={setPage}
        emptyTitle={status === 'requested' ? 'Nothing waiting' : 'No concessions'}
        emptyDescription="The office requests a concession from a student’s Fees tab; a principal decides it here."
      />
      <ApproveDialog concession={approving} onClose={() => setApproving(null)} />
      {rejection.dialog}
      <ConfirmWithReasonDialog
        open={ending !== null}
        onOpenChange={(open) => !open && setEnding(null)}
        title={`End concession: ${ending?.studentName ?? ''}`}
        description="Future charges are raised in full. Charges already raised keep their concession."
        confirmLabel="End concession"
        minLength={3}
        destructive
        pending={end.isPending}
        onConfirm={(reason) => ending && end.mutate({ id: ending.id, reason })}
      />
    </>
  );
}

/** The concession's decisions refresh the fee lists and the Approvals inbox. */
function useSettleConcession() {
  const queryClient = useQueryClient();
  return (all: boolean) => {
    void queryClient.invalidateQueries({ queryKey: all ? feesKeys.all : feesKeys.concessions });
    void queryClient.invalidateQueries({ queryKey: ['school', 'approvals'] });
  };
}

/**
 * Rejecting a requested concession (R183) with a reason, shared by this queue and the Approvals
 * sheet: `start` opens the reason step, `dialog` is placed once.
 */
export function useConcessionReject(onSettled: () => void = () => undefined) {
  const settle = useSettleConcession();
  const [rejecting, setRejecting] = useState<ConcessionDto | null>(null);
  const reject = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      unwrap(chargesApi.POST('/api/v1/concessions/{id}/reject', { params: { path: { id } }, body: { reason } })),
    onSuccess: (c) => {
      toast.success(`Concession for ${c.studentName} rejected.`);
      settle(true);
      setRejecting(null);
      onSettled();
    },
    onError: (error) => {
      toastApiError(error);
      if (error instanceof ApiError && error.status === 409) {
        settle(false);
        setRejecting(null);
        onSettled();
      }
    },
  });
  const dialog = (
    <ConfirmWithReasonDialog
      open={rejecting !== null}
      onOpenChange={(open) => !open && setRejecting(null)}
      title={`Reject concession: ${rejecting?.studentName ?? ''}`}
      confirmLabel="Reject"
      minLength={3}
      destructive
      pending={reject.isPending}
      onConfirm={(reason) => rejecting && reject.mutate({ id: rejecting.id, reason })}
    />
  );
  return { start: setRejecting, open: rejecting !== null, dialog };
}

/**
 * Approving a requested concession (R183, A6): the "apply to open charges" choice (on by default)
 * and the approve, shared by the dialog here and the Approvals sheet. A 409 settles too.
 */
export function useConcessionApproval(onDone: () => void) {
  const settle = useSettleConcession();
  const [apply, setApply] = useState(true);
  const approve = useMutation({
    mutationFn: (c: ConcessionDto) =>
      unwrap(chargesApi.POST('/api/v1/concessions/{id}/approve', { params: { path: { id: c.id } }, body: { applyToOpenCharges: apply } })),
    onSuccess: (decision) => {
      const credited = decision.adjustments.reduce((sum, a) => sum + a.amount, 0);
      // Phase close G6: asked to apply but nothing was open (e.g. an admission fee already paid in
      // full): say so, rather than implying a credit.
      toast.success(
        decision.adjustments.length > 0
          ? `Approved. ${formatRupees(credited)} credited on ${decision.adjustments.length} open charge(s).`
          : apply
            ? 'Approved. There was no open charge to reduce; anything already paid is unchanged.'
            : 'Approved. It applies to charges raised from now on.',
      );
      settle(true);
      onDone();
    },
    onError: (error) => {
      toastApiError(error);
      if (error instanceof ApiError && error.status === 409) {
        settle(false);
        onDone();
      }
    },
  });
  const field = (from: string) => (
    <Label className="flex items-start gap-2 font-normal">
      <input type="checkbox" className="mt-1" checked={apply} onChange={(e) => setApply(e.target.checked)} />
      <span>
        Apply to open charges already raised from {formatMonth(from)}
        <span className="block text-xs text-muted-foreground">Each gets a credit line; nothing already paid changes.</span>
      </span>
    </Label>
  );
  return { field, pending: approve.isPending, approve: (c: ConcessionDto) => approve.mutate(c) };
}

function ApproveDialog({ concession, onClose }: { concession: ConcessionDto | null; onClose: () => void }) {
  const approval = useConcessionApproval(onClose);
  return (
    <Dialog open={concession !== null} onOpenChange={(open) => !open && !approval.pending && onClose()}>
      <DialogContent>
        {concession && (
          <>
            <DialogHeader>
              <DialogTitle>Approve concession: {concession.studentName}</DialogTitle>
              <DialogDescription>
                {concessionTerms(concession)} on {concession.heads.map((h) => h.name).join(', ')} from{' '}
                {formatMonth(concession.effectiveFrom)}. {concession.reason}
              </DialogDescription>
            </DialogHeader>
            {approval.field(concession.effectiveFrom)}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={approval.pending} onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" disabled={approval.pending} onClick={() => approval.approve(concession)}>
                {approval.pending ? 'Approving…' : 'Approve'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
