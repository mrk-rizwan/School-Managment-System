'use client';

import { SCHOOL_STATUSES, type SchoolStatus } from '@asms/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/app-shell';
import { FilterTabs } from '@/components/area-tabs';
import { DataTable, SortHeader, type DataTableFeatures } from '@/components/data-table';
import { IndexToolbar, SearchField } from '@/components/list-filters';
import { buttonVariants } from '@/components/ui/button';
import { unwrap } from '@/lib/api/client';
import {
  platform,
  type SchoolDto,
  type SchoolListQuery,
  type SchoolSort,
} from '@/lib/api/platform-contract';
import { formatDate } from '@/lib/format';
import { useListPage } from '@/lib/hooks';
import { useListSearch } from '@/lib/list-search';
import { platformKeys } from '@/lib/platform-session';
import { SCHOOL_STATUS_LABELS, SchoolStatusBadge } from './school-ui';

const LIMIT = 25;

type SortField = 'name' | 'shortCode' | 'status' | 'createdAt';

const STATUS_TABS: { value: SchoolStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  ...SCHOOL_STATUSES.map((s) => ({ value: s, label: SCHOOL_STATUS_LABELS[s] })),
];

/**
 * Every school on the platform (platform-schools.html). Only what GET /platform/schools serves:
 * name, short code, status, SMS limit and created date. The search box sends `q` only when the
 * API would accept it (contracts/slice-1.md §4.1); the top bar's search arrives as ?q=.
 */
export function SchoolList() {
  const asked = useSearchParams().get('q') ?? '';
  const [search, setSearch] = useState(asked);
  const [lastAsked, setLastAsked] = useState(asked);
  if (asked !== lastAsked) {
    setLastAsked(asked);
    setSearch(asked);
  }
  const [status, setStatus] = useState<SchoolStatus | ''>('');
  const [sort, setSort] = useState<SchoolSort>('name');
  const { q, identity, hint } = useListSearch(search);
  const [page, setPage] = useListPage([status, q, sort]);

  const query: SchoolListQuery = {
    page,
    limit: LIMIT,
    sort,
    ...(status && { status }),
    ...(q && { q }),
  };
  const schools = useQuery({
    queryKey: [...platformKeys.schools, 'list', query],
    queryFn: () => unwrap(platform.GET('/api/v1/platform/schools', { params: { query } })),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo(() => {
    const column = createColumnHelper<DataTableFeatures, SchoolDto>();
    const sortable = (field: SortField, label: string) =>
      function Header() {
        return <SortHeader field={field} label={label} sort={sort} onSort={setSort} />;
      };
    return [
      column.accessor('name', {
        header: sortable('name', 'School'),
        cell: (info) => (
          <Link
            href={`/platform/schools/${info.row.original.id}`}
            className="font-semibold text-text underline-offset-4 hover:underline"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      column.accessor('shortCode', {
        header: sortable('shortCode', 'Short code'),
        cell: (info) => <span className="text-text-secondary tabular-nums">{info.getValue()}</span>,
      }),
      column.accessor('status', {
        header: sortable('status', 'Status'),
        cell: (info) => <SchoolStatusBadge status={info.getValue()} />,
      }),
      column.accessor('smsMonthlyCap', {
        header: 'Monthly SMS limit',
        cell: (info) => <span className="tabular-nums">{info.getValue().toLocaleString('en-PK')}</span>,
      }),
      column.accessor('createdAt', {
        header: sortable('createdAt', 'Created'),
        cell: (info) => <span className="tabular-nums">{formatDate(info.getValue())}</span>,
      }),
    ];
  }, [sort]);

  const filtered = Boolean(status || q);

  return (
    <div className="mx-auto max-w-290">
      <PageHeader
        title="Schools"
        actions={
          <Link href="/platform/schools/new" className={buttonVariants()}>
            New school
          </Link>
        }
      />
      <DataTable
        toolbar={
          <IndexToolbar
            tabs={<FilterTabs label="School status" tabs={STATUS_TABS} value={status} onChange={setStatus} />}
            search={
              <SearchField
                bar
                value={search}
                onChange={setSearch}
                placeholder="Search by school name or short code"
                hint={identity ? 'Search by school name or short code.' : hint}
                hintTone={identity ? 'destructive' : 'muted'}
              />
            }
          />
        }
        columns={columns}
        query={schools}
        getRowId={(row) => row.id}
        page={page}
        limit={LIMIT}
        onPageChange={setPage}
        emptyTitle={filtered ? 'No schools match' : 'No schools yet'}
        emptyDescription={
          filtered
            ? 'Try another tab or search.'
            : 'Create the first school to give it a console. It starts on trial.'
        }
        emptyAction={
          !filtered && (
            <Link href="/platform/schools/new" className={buttonVariants({ variant: 'outline' })}>
              New school
            </Link>
          )
        }
      />
    </div>
  );
}
