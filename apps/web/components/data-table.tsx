'use client';

import { tableFeatures, useTable, type ColumnDef } from '@tanstack/react-table';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState, ErrorState, NoPermissionState, isPermissionDenied } from './page-states';

/**
 * The one table component (plan §3.10). Pagination, sorting and filtering happen on the server:
 * the table renders exactly the page its query holds and reports page changes upward.
 * Build columns with `createColumnHelper<DataTableFeatures, Row>()`.
 */
export const dataTableFeatures = tableFeatures({});
export type DataTableFeatures = typeof dataTableFeatures;

/** The part of a TanStack Query result for one page of a list that the table reads. */
export type PageQuery<TData> = {
  data: { data: TData[]; page: number; limit: number; total: number } | undefined;
  isPending: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  refetch: () => unknown;
};

const NO_ROWS: never[] = [];

type DataTableProps<TData extends object> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- columns hold mixed value types
  columns: ColumnDef<DataTableFeatures, TData, any>[];
  /**
   * The list query, as the API returns a page: `{ data, page, limit, total }`. Run it with
   * `placeholderData: keepPreviousData`: a placeholder page shows as loading.
   */
  query: PageQuery<TData>;
  /** The page and page size asked for, shown until the first answer arrives. */
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  getRowId?: (row: TData) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  /**
   * The index card's top (students.png): view tabs, the search bar and filter pills, drawn inside
   * the table's card above the rows. It stays when the list is empty or fails, so a filter can be
   * undone where it was set.
   */
  toolbar?: React.ReactNode;
};

export function DataTable<TData extends object>({
  columns,
  query,
  page: requestedPage,
  limit: requestedLimit,
  onPageChange,
  getRowId,
  emptyTitle,
  emptyDescription,
  emptyAction,
  toolbar,
}: DataTableProps<TData>) {
  const result = query.data;
  const data: TData[] = result?.data ?? NO_ROWS;
  const page = result?.page ?? requestedPage;
  const limit = result?.limit ?? requestedLimit;
  const total = result?.total ?? 0;
  const isLoading = query.isPending || query.isPlaceholderData;
  const error = query.error;
  const onRetry = () => void query.refetch();
  const table = useTable({ features: dataTableFeatures, columns, data, getRowId });

  if (error) {
    return (
      <Frame toolbar={toolbar}>
        {isPermissionDenied(error) ? (
          <NoPermissionState />
        ) : (
          <ErrorState error={error} onRetry={onRetry} />
        )}
      </Frame>
    );
  }

  const rows = table.getRowModel().rows;

  if (!isLoading && rows.length === 0) {
    return (
      <Frame toolbar={toolbar}>
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </Frame>
    );
  }

  return (
    <Frame toolbar={toolbar}>
      <Table aria-busy={isLoading}>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: Math.min(limit, 8) }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
      <TablePagination page={page} limit={limit} total={total} loading={isLoading} onPageChange={onPageChange} />
    </Frame>
  );
}

/**
 * The page footer of a server-paginated table: "Showing x–y of n" and the page buttons. The one
 * DataTable draws; a table that renders its own rows (an editable sheet) puts it under them.
 */
export function TablePagination({
  page,
  limit,
  total,
  loading,
  onPageChange,
}: {
  page: number;
  limit: number;
  total: number;
  /** Loading (or showing a placeholder page): the buttons wait. */
  loading: boolean;
  onPageChange: (page: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const first = total === 0 ? 0 : (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);
  return (
    <div className="flex items-center justify-center gap-3 rounded-b-xl border-t border-border-secondary bg-surface-secondary px-3 py-2 text-xs text-text-secondary">
      <span aria-live="polite">{loading ? 'Loading…' : `Showing ${first}–${last} of ${total}`}</span>
      <span className="hidden sm:inline">
        Page {page} of {pageCount}
      </span>
      <div className="flex items-center">
        <Button
          variant="outline"
          size="icon-sm"
          className="rounded-r-none"
          aria-label="Previous page"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="-ml-px rounded-l-none"
          aria-label="Next page"
          disabled={loading || page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}

/**
 * A sortable column header for server-side sort. The API's sort value is the field name for
 * ascending and `-field` for descending; clicking toggles, starting ascending.
 * Use it as a column `header`: `header: () => <SortHeader field="name" label="Name" ... />`.
 */
export function SortHeader<F extends string>({
  field,
  label,
  sort,
  onSort,
}: {
  field: F;
  label: string;
  sort: F | `-${F}`;
  onSort: (sort: F | `-${F}`) => void;
}) {
  const direction = sort === field ? 'ascending' : sort === `-${field}` ? 'descending' : null;
  const Icon =
    direction === 'ascending'
      ? ArrowUpIcon
      : direction === 'descending'
        ? ArrowDownIcon
        : ArrowUpDownIcon;
  return (
    <button
      type="button"
      className="-mx-1 inline-flex items-center gap-1 rounded-sm px-1 font-medium hover:text-text focus-visible:outline-2 focus-visible:outline-border-focus"
      onClick={() => onSort(direction === 'ascending' ? `-${field}` : field)}
    >
      {label}
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{direction ? `, sorted ${direction}` : ', not sorted'}</span>
    </button>
  );
}

/**
 * `disabled` greys an action the user holds but may not take now (rule 24's reach: a default
 * password), with `hint` saying why.
 */
export type RowAction = { label: string; onSelect: () => void; destructive?: boolean; disabled?: boolean; hint?: string };

/** The per-row actions menu. Renders nothing when the user may take no action on the row. */
export function RowActions({ label, actions }: { label: string; actions: RowAction[] }) {
  if (actions.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${label}`} />}
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.label}
            variant={action.destructive ? 'destructive' : 'default'}
            onClick={action.onSelect}
            disabled={action.disabled}
            title={action.disabled ? action.hint : undefined}
          >
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A cell flag for a missing value the office should fill in ("No CNIC", "No phone"). */
export function MissingBadge({ children }: { children: React.ReactNode }) {
  return <Badge variant="outline">{children}</Badge>;
}

function Frame({ toolbar, children }: { toolbar?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl bg-card shadow-card">
      {toolbar && <div className="border-b border-border-secondary">{toolbar}</div>}
      {children}
    </div>
  );
}
