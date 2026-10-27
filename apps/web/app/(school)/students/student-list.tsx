'use client';

import { Capability, STUDENT_STATUSES, normaliseIdentityDigits, type StudentStatus as Status } from '@asms/shared';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { PlusIcon, SearchIcon, UserRoundIcon } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useId, useMemo, useState } from 'react';
import { PageHeader } from '@/components/app-shell';
import { DataTable, SortHeader, type DataTableFeatures } from '@/components/data-table';
import { FilterTabs } from '@/components/area-tabs';
import { ClearFilters, FilterSelect, SearchField } from '@/components/list-filters';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { unwrap } from '@/lib/api/client';
import { describeApiError } from '@/lib/api/errors';
import {
  studentsApi,
  type StudentDto,
  type StudentListQuery,
  type StudentSort,
  type StudentStatus,
} from '@/lib/api/school-students-contract';
import { formatDay } from '@/lib/format';
import { useListPage } from '@/lib/hooks';
import { useListSearch } from '@/lib/list-search';
import { useCapabilities } from '@/lib/school-session';
import { formatIdentityInput } from '@/lib/validation';
import { NO_PLACEMENT, PlacementSelects, type Placement } from './_lib/placement';
import {
  placeLabel,
  STUDENT_STATUS_LABELS,
  studentsKeys,
  StudentStatusBadge,
} from './_lib/students-ui';

const LIMIT = 25;

// The status views along the top of the card (students.png). Active is the default.
const STATUS_TABS: { value: Status | ''; label: string }[] = [
  { value: '', label: 'All' },
  ...STUDENT_STATUSES.map((s) => ({ value: s, label: STUDENT_STATUS_LABELS[s] })),
];
type Flag = '' | 'true' | 'false';

/**
 * contracts/slice-6.md §3.1 and §10. A teacher sees only their sections: the API scopes the rows.
 * `q` is sent only when the API would accept it; a B-Form number goes to the POST lookup instead.
 */
export function StudentList() {
  const { can } = useCapabilities();
  const canAdmit = can(Capability.STUDENT_CREATE);
  const [sort, setSort] = useState<StudentSort>('fullName');
  // The top bar's search arrives as ?q= (never an identity number: the top bar refuses those).
  const asked = useSearchParams().get('q') ?? '';
  const [search, setSearch] = useState(asked);
  const [lastAsked, setLastAsked] = useState(asked);
  if (asked !== lastAsked) {
    setLastAsked(asked);
    setSearch(asked);
  }
  const [status, setStatus] = useState<StudentStatus | ''>('active');
  const [placement, setPlacement] = useState<Placement>(NO_PLACEMENT);
  const [hasLogin, setHasLogin] = useState<Flag>('');
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupDigits, setLookupDigits] = useState<string | undefined>();
  const { q, identity, hint } = useListSearch(search);
  const { academicYearId, classId, sectionId } = placement;
  const [page, setPage] = useListPage([sort, q, status, academicYearId, classId, sectionId, hasLogin]);

  const query: StudentListQuery = {
    page,
    limit: LIMIT,
    sort,
    ...(status && { status }),
    ...(q && { q }),
    ...(academicYearId && { academicYearId }),
    ...(classId && { classId }),
    ...(sectionId && { sectionId }),
    ...(hasLogin && { hasLogin: hasLogin === 'true' }),
  };
  const students = useQuery({
    queryKey: [...studentsKeys.list, query],
    queryFn: () => unwrap(studentsApi.GET('/api/v1/students', { params: { query } })),
    placeholderData: keepPreviousData,
  });

  const openLookupWithSearch = () => {
    // The digits move into the lookup form and leave the search box.
    setLookupDigits(search.replace(/\D/g, ''));
    setSearch('');
    setLookupOpen(true);
  };

  const columns = useMemo(() => {
    // SortHeader toggles to `-field`; every sortable column here allows both directions.
    const onSort = (value: string) => setSort(value as StudentSort);
    const column = createColumnHelper<DataTableFeatures, StudentDto>();
    return [
      column.accessor('fullName', {
        header: () => <SortHeader field="fullName" label="Name" sort={sort} onSort={onSort} />,
        cell: (info) => (
          <span className="flex flex-wrap items-center gap-2">
            <Link
              href={`/students/${info.row.original.id}`}
              className="font-semibold text-text no-underline underline-offset-4 hover:underline"
            >
              {info.getValue()}
            </Link>
            {/* Phase 5 slice 40 (R323): a query on the student, never a gate. */}
            {info.row.original.documentsIncomplete && (
              <Badge variant="attention" progress="incomplete">
                Documents incomplete
              </Badge>
            )}
          </span>
        ),
      }),
      column.accessor('admissionNo', {
        header: () => (
          <SortHeader field="admissionNo" label="Admission no." sort={sort} onSort={onSort} />
        ),
        cell: (info) => <span className="text-text-secondary tabular-nums">{info.getValue()}</span>,
      }),
      column.display({
        id: 'class',
        header: 'Class',
        cell: (info) => placeLabel(info.row.original.current) ?? <span className="text-muted-foreground">—</span>,
      }),
      column.display({
        id: 'rollNo',
        // rollNo sorts ascending only (nulls last), so it has no descending toggle.
        header: () => (
          <button
            type="button"
            className="-mx-1 rounded px-1 font-medium hover:text-foreground"
            aria-pressed={sort === 'rollNo'}
            onClick={() => setSort('rollNo')}
          >
            Roll no.
          </button>
        ),
        cell: (info) => info.row.original.current?.rollNo ?? '—',
      }),
      column.accessor('status', {
        header: 'Status',
        cell: (info) => <StudentStatusBadge status={info.getValue()} />,
      }),
      column.accessor('admittedOn', {
        header: () => (
          <SortHeader field="admittedOn" label="Admitted" sort={sort} onSort={onSort} />
        ),
        cell: (info) => formatDay(info.getValue()),
      }),
      column.accessor('userId', {
        header: 'Login',
        cell: (info) =>
          info.getValue() ? (
            <Badge variant="secondary">Has login</Badge>
          ) : (
            <span className="text-muted-foreground">None</span>
          ),
      }),
    ];
  }, [sort]);

  const filtered = Boolean(q || status !== 'active' || academicYearId || hasLogin);

  return (
    <>
      <PageHeader
        icon={UserRoundIcon}
        title="Students"
        actions={
          canAdmit && (
            <>
              <Button variant="outline" onClick={() => setLookupOpen(true)}>
                <SearchIcon />
                Find by B-Form
              </Button>
              <Link href="/admissions/new" className={buttonVariants()}>
                <PlusIcon />
                New admission
              </Link>
            </>
          )
        }
      />
      <DataTable
        toolbar={
          <>
            <div className="flex min-h-11 items-center px-2 py-1.5">
              <FilterTabs label="Student status" tabs={STATUS_TABS} value={status} onChange={setStatus} />
            </div>
            <div className="border-t border-border-secondary p-2">
                <SearchField
                  bar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search by name or admission no."
                  hint={
                    identity ? (
                      <>
                        That looks like a B-Form number.{' '}
                        {canAdmit ? (
                          <button
                            type="button"
                            className="font-medium text-foreground underline underline-offset-4"
                            onClick={openLookupWithSearch}
                          >
                            Use Find by B-Form
                          </button>
                        ) : (
                          'Search by name or admission number.'
                        )}
                      </>
                    ) : (
                      hint
                    )
                  }
                />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border-secondary py-2 pr-2 pl-3">
              <PlacementSelects value={placement} onChange={setPlacement} anyLabel="Any" includeClosedYears pills />
              <FilterSelect pill label="Login" value={hasLogin} onChange={setHasLogin}>
                <option value="">Any</option>
                <option value="true">Has login</option>
                <option value="false">No login</option>
              </FilterSelect>
              {(academicYearId || hasLogin) && (
                <ClearFilters
                  onClear={() => {
                    setPlacement(NO_PLACEMENT);
                    setHasLogin('');
                  }}
                />
              )}
            </div>
          </>
        }
        columns={columns}
        query={students}
        getRowId={(row) => row.id}
        page={page}
        limit={LIMIT}
        onPageChange={setPage}
        emptyTitle={filtered ? 'No students match' : 'No students yet'}
        emptyDescription={
          filtered ? 'Try a different search or filter.' : 'Students are added by admission.'
        }
        emptyAction={
          canAdmit &&
          !filtered && (
            <Link href="/admissions/new" className={buttonVariants({ variant: 'outline' })}>
              New admission
            </Link>
          )
        }
      />
      {canAdmit && (
        <StudentLookupDialog
          open={lookupOpen}
          initialDigits={lookupDigits}
          onOpenChange={(open) => {
            setLookupOpen(open);
            if (!open) setLookupDigits(undefined);
          }}
        />
      )}
    </>
  );
}

/** POST /students/lookup (§3.4). The digits are cleared as soon as the request is sent. */
function StudentLookupDialog({
  open,
  onOpenChange,
  initialDigits,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDigits?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open && <LookupForm initialDigits={initialDigits} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function LookupForm({ initialDigits, onDone }: { initialDigits?: string; onDone: () => void }) {
  const id = useId();
  const [value, setValue] = useState(initialDigits ? formatIdentityInput(initialDigits) : '');
  const lookup = useMutation({
    mutationFn: (bForm: string) =>
      unwrap(studentsApi.POST('/api/v1/students/lookup', { body: { bForm } })),
  });
  const digits = normaliseIdentityDigits(value);
  const hit = lookup.data?.data[0];

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!digits || lookup.isPending) return;
        lookup.mutate(digits);
        setValue('');
      }}
    >
      <DialogHeader>
        <DialogTitle>Find by B-Form</DialogTitle>
        <DialogDescription>Look a student up by their B-Form or CRC number.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor={id}>B-Form number</Label>
        <Input
          id={id}
          value={value}
          autoComplete="off"
          autoFocus
          inputMode="numeric"
          maxLength={15}
          placeholder="#####-#######-#"
          onChange={(event) => setValue(formatIdentityInput(event.target.value))}
        />
      </div>
      {lookup.error && (
        <p role="alert" className="text-sm text-destructive">
          {describeApiError(lookup.error)}
        </p>
      )}
      {lookup.data && (
        <div role="status" className="text-sm">
          {hit ? (
            <p className="rounded-lg border p-3">
              <Link
                href={`/students/${hit.student.id}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {hit.student.fullName}
              </Link>
              <span className="text-muted-foreground">
                {' '}
                — admission no. {hit.student.admissionNo},{' '}
                {STUDENT_STATUS_LABELS[hit.student.status].toLowerCase()}
                {hit.student.current ? `, ${placeLabel(hit.student.current)}` : ''}
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground">No student has this B-Form number.</p>
          )}
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Close
        </Button>
        <Button type="submit" disabled={!digits || lookup.isPending}>
          {lookup.isPending ? 'Searching…' : 'Search'}
        </Button>
      </DialogFooter>
    </form>
  );
}
