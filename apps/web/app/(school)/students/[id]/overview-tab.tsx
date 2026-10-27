'use client';

import { Capability, formatPercentLabel, formatRupees, resultTermLabel, yearMonthOf } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { LoadingState } from '@/components/page-states';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { unwrap } from '@/lib/api/client';
import { attendanceApi, type StudentAttendanceDto } from '@/lib/api/school-attendance-contract';
import { chargesApi, type ChargeDto } from '@/lib/api/school-charges-contract';
import { myResultsApi, type ResultDto } from '@/lib/api/school-my-results-contract';
import { studentsApi, type StudentDetailDto } from '@/lib/api/school-students-contract';
import { transportApi } from '@/lib/api/school-transport-contract';
import { formatDate, formatDay, todayInSchool } from '@/lib/format';
import { useCapabilities } from '@/lib/school-session';
import { cn } from '@/lib/utils';
import { STATUS_FILL, STATUS_LABELS, STATUS_LETTER, attendanceKeys } from '../../attendance/_lib/attendance-ui';
import { feesKeys, formatMonth } from '../../fees/_lib/fees-ui';
import { CONTACT_CAPABILITY_LABELS } from '../../guardians/_lib/guardians-ui';
import { myResultsKeys } from '../../my-results/_lib/my-results-ui';
import { transportKeys } from '../../transport/_lib/transport-ui';
import { RELATIONSHIP_LABELS, placeLabel, studentsKeys } from '../_lib/students-ui';
import { useDuesClearance } from './dues-clearance-panel';

/** The tabs the overview's cards open. */
export type OverviewTarget = 'fees' | 'attendance' | 'results' | 'guardians' | 'transport';

/**
 * The student record's summary (asms-polaris-ui student.png): the figures that matter, then the
 * fee ledger, this month's attendance and the results in the main column, and the guardians and
 * placement at the side. Read-only and drawn from the same reads as the full tabs, each asked for
 * only when the user may read it (a teacher sees no money, R234). No identity number is shown.
 */
export function OverviewTab({
  student,
  onOpen,
  side,
}: {
  student: StudentDetailDto;
  onOpen: (tab: OverviewTarget) => void;
  /** The record's own action cards (status, login), placed under the side cards. */
  side?: React.ReactNode;
}) {
  const { can } = useCapabilities();
  const money = can(Capability.FEE_STATEMENT_VIEW);
  const today = todayInSchool();
  const monthStart = `${yearMonthOf(today)}-01`;

  const clearance = useDuesClearance(student.id, money);
  const attendance = useQuery({
    queryKey: [...attendanceKeys.student(student.id), monthStart, today],
    queryFn: () =>
      unwrap(
        attendanceApi.GET('/api/v1/students/{id}/attendance', {
          params: { path: { id: student.id }, query: { dateFrom: monthStart, dateTo: today } },
        }),
      ),
  });
  const results = useQuery({
    queryKey: myResultsKeys.student(student.id, 1),
    queryFn: () =>
      unwrap(myResultsApi.GET('/api/v1/students/{id}/results', { params: { path: { id: student.id }, query: { page: 1, limit: 3 } } })),
  });

  const lastResult = results.data?.data[0];
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 gap-4">
        <Card className="gap-0 py-0">
          <dl className="grid grid-cols-2 sm:grid-cols-4">
            {money && (
              <Figure label="Outstanding" value={typeof clearance.data?.outstanding === 'number' ? formatRupees(clearance.data.outstanding) : undefined} />
            )}
            <Figure
              label="Attendance this month"
              value={attendance.data ? (typeof attendance.data.percentage === 'number' ? `${attendance.data.percentage.toFixed(1)}%` : 'No days yet') : undefined}
            />
            <Figure
              label="Last result"
              value={lastResult ? `${formatPercentLabel(lastResult.percentBp)} · ${lastResult.grade}` : results.data ? 'None yet' : undefined}
            />
            <Figure label="Student since" value={formatMonth(yearMonthOf(student.admittedOn))} />
          </dl>
        </Card>
        {money && <FeeLedger studentId={student.id} onOpen={() => onOpen('fees')} />}
        <RecentAttendance summary={attendance.data} loading={attendance.isPending} onOpen={() => onOpen('attendance')} />
        <ResultsCard results={results.data?.data} loading={results.isPending} onOpen={() => onOpen('results')} />
      </div>
      <div className="grid gap-4">
        <GuardiansCard studentId={student.id} onOpen={() => onOpen('guardians')} />
        <PlacementCard student={student} />
        {side}
      </div>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="border-border-secondary px-4 py-3 not-first:border-l max-sm:nth-3:border-l-0">
      <dt className="text-xs text-text-secondary">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold tabular-nums">{value ?? <span className="text-text-secondary">—</span>}</dd>
    </div>
  );
}

function CardHead({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-1">
      <h2 className="text-sm font-semibold">{title}</h2>
      {action}
    </div>
  );
}

function OpenLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="text-sm text-text-link hover:underline">
      {children}
    </button>
  );
}

// -------------------------------------------------------------------------------- fee ledger

/** A charge's state in words, with the badge tone for it (never colour alone). */
function chargeState(charge: ChargeDto, today: string) {
  if (charge.status === 'settled') return { label: 'Paid', tone: 'neutral', progress: 'complete' } as const;
  if (charge.status === 'voided') return { label: 'Voided', tone: 'neutral', progress: undefined } as const;
  if (charge.status === 'waived') return { label: 'Waived', tone: 'neutral', progress: undefined } as const;
  if (charge.dueOn < today) return { label: 'Overdue', tone: 'critical', progress: 'incomplete' } as const;
  if (charge.allocatedAmount > 0) return { label: 'Partly paid', tone: 'warning', progress: 'partial' } as const;
  return { label: 'Unpaid', tone: 'attention', progress: 'incomplete' } as const;
}

function FeeLedger({ studentId, onOpen }: { studentId: string; onOpen: () => void }) {
  const today = todayInSchool();
  const statement = useQuery({
    queryKey: [...feesKeys.statement(studentId), 1],
    queryFn: () =>
      unwrap(chargesApi.GET('/api/v1/students/{id}/fee-statement', { params: { path: { id: studentId }, query: { page: 1, limit: 25 } } })),
  });
  const charges = statement.data?.charges?.data ?? [];
  return (
    <Card className="gap-0 py-0">
      <CardHead title="Fee ledger" action={<OpenLink onClick={onOpen}>View statement</OpenLink>} />
      {statement.isPending ? (
        <LoadingState rows={3} />
      ) : charges.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-text-secondary">No charges this year.</p>
      ) : (
        <ul className="px-4 pb-2">
          {charges.slice(0, 4).map((charge) => {
            const state = chargeState(charge, today);
            return (
              <li key={charge.id} className="flex items-center gap-3 border-border-secondary py-2.5 not-first:border-t">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {charge.feeHeadName}
                    {charge.period && ` · ${formatMonth(charge.period)}`}
                  </p>
                  <p className="truncate text-sm text-text-secondary">
                    {charge.description ? `${charge.description} · ` : ''}due {formatDay(charge.dueOn)}
                  </p>
                </div>
                <Badge variant={state.tone} progress={state.progress}>
                  {state.label}
                </Badge>
                <span className="w-24 text-right text-sm tabular-nums">
                  {formatRupees((charge.status === 'open' ? charge.outstanding : charge.amount) ?? 0)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------------- recent attendance

function RecentAttendance({
  summary,
  loading,
  onOpen,
}: {
  summary: StudentAttendanceDto | undefined;
  loading: boolean;
  onOpen: () => void;
}) {
  const shown = (summary?.days ?? []).filter((d) => d.teachingDay && d.enrolled);
  return (
    <Card className="gap-0 py-0">
      <CardHead
        title="Recent attendance"
        action={
          summary && summary.countedDays > 0 ? (
            <span className="text-sm text-text-secondary">
              {summary.present + summary.late} of {summary.countedDays} days present
              {summary.late > 0 && ` · ${summary.late} late`}
            </span>
          ) : undefined
        }
      />
      {loading ? (
        <LoadingState rows={1} />
      ) : shown.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-text-secondary">No school days recorded this month yet.</p>
      ) : (
        <ol className="flex flex-wrap gap-1 px-4 pt-2 pb-4" aria-label="This month, day by day">
          {shown.map((day) => (
            <li key={day.date} className="grid w-7 justify-items-center gap-1">
              <span
                className={cn(
                  'grid h-7 w-7 place-items-center rounded-md text-2xs font-semibold',
                  day.status ? STATUS_FILL[day.status] : 'border border-dashed border-border-tertiary text-icon-secondary',
                )}
                title={`${formatDay(day.date)}: ${day.status ? STATUS_LABELS[day.status] : 'Not recorded'}`}
              >
                <span aria-hidden="true">{day.status ? STATUS_LETTER[day.status] : '·'}</span>
                <span className="sr-only">
                  {formatDay(day.date)}: {day.status ? STATUS_LABELS[day.status] : 'Not recorded'}
                </span>
              </span>
              <span className="text-2xs text-icon-secondary" aria-hidden="true">
                {Number(day.date.slice(8, 10))}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="border-t border-border-secondary px-4 py-2">
        <OpenLink onClick={onOpen}>Attendance by month</OpenLink>
      </div>
    </Card>
  );
}

// ----------------------------------------------------------------------------------- results

function ResultsCard({
  results,
  loading,
  onOpen,
}: {
  results: ResultDto[] | undefined;
  loading: boolean;
  onOpen: () => void;
}) {
  return (
    <Card className="gap-0 py-0">
      <CardHead title="Results" action={<OpenLink onClick={onOpen}>Report cards</OpenLink>} />
      {loading ? (
        <LoadingState rows={2} />
      ) : !results || results.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-text-secondary">No published results yet.</p>
      ) : (
        <ul className="px-4 pb-2">
          {results.map((r) => (
            <li key={r.id} className="flex items-center gap-3 border-border-secondary py-2.5 not-first:border-t">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {resultTermLabel(r)} ({r.className} {r.sectionName})
                </p>
                <p className="text-sm text-text-secondary">
                  {r.publishedAt && `Published ${formatDate(r.publishedAt)}`}
                  {r.showPosition && r.position !== null && ` · position ${r.position} of ${r.positionOf}`}
                </p>
              </div>
              <Badge variant={r.passed ? 'success' : 'critical'}>{r.passed ? 'Passed' : 'Not passed'}</Badge>
              <span className="w-24 text-right text-sm tabular-nums">
                {formatPercentLabel(r.percentBp)} · {r.grade}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// --------------------------------------------------------------------------------- side cards

function GuardiansCard({ studentId, onOpen }: { studentId: string; onOpen: () => void }) {
  const links = useQuery({
    queryKey: [...studentsKeys.links(studentId), { page: 1, limit: 25 }],
    queryFn: () =>
      unwrap(studentsApi.GET('/api/v1/students/{id}/guardian-links', { params: { path: { id: studentId }, query: { page: 1, limit: 25 } } })),
  });
  const rows = (links.data?.data ?? []).filter((l) => l.endedAt === null);
  return (
    <Card className="gap-0 py-0">
      <CardHead title={rows.length > 1 ? 'Guardians' : 'Guardian'} action={<OpenLink onClick={onOpen}>Manage</OpenLink>} />
      {links.isPending ? (
        <LoadingState rows={2} />
      ) : rows.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-text-secondary">No guardian linked.</p>
      ) : (
        <ul className="grid gap-4 px-4 pt-1 pb-4">
          {rows.map((link) => (
            <li key={link.id} className="grid gap-0.5 text-sm">
              <Link href={`/guardians/${link.guardianId}`}>{link.guardianFullName}</Link>
              <span className="text-text-secondary">
                {RELATIONSHIP_LABELS[link.relationship]}
                {link.isPrimaryContact && ' · primary contact'}
                {link.isFeePayer && ' · pays fees'}
              </span>
              {link.phone && <span className="tabular-nums">{link.phone}</span>}
              {link.contactCapability && (
                <span>
                  <Badge variant={link.contactCapability === 'keypad' ? 'neutral' : 'success'}>
                    {CONTACT_CAPABILITY_LABELS[link.contactCapability]}
                  </Badge>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function PlacementCard({ student }: { student: StudentDetailDto }) {
  const transport = useQuery({
    queryKey: transportKeys.student(student.id),
    queryFn: () => unwrap(transportApi.GET('/api/v1/students/{id}/transport', { params: { path: { id: student.id } } })),
  });
  const route = transport.data?.current;
  const rows: [string, React.ReactNode][] = [
    ['Class', placeLabel(student.current) ?? 'Not enrolled'],
    ['Roll no.', student.current?.rollNo ?? '—'],
    ['Admission no.', student.admissionNo],
    ['Admitted', formatDay(student.admittedOn)],
    ['Transport', route ? `${route.routeName} · ${route.stopName}` : transport.isPending ? '…' : 'None'],
  ];
  return (
    <Card className="gap-0 py-0">
      <CardHead title="Class and section" />
      <dl className="grid gap-2.5 px-4 pt-1 pb-4 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-text-secondary">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
