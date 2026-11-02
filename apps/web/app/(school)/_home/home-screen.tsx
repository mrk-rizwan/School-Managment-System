'use client';

import { Capability, dayInSchool, formatRupees, monthLabel, PAYMENT_METHOD_LABELS, shortMonthLabel } from '@asms/shared';
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  BadgePercentIcon,
  CalendarIcon,
  CircleCheckIcon,
  ClipboardCheckIcon,
  FileCheckIcon,
  FileUpIcon,
  GraduationCapIcon,
  HandCoinsIcon,
  PencilLineIcon,
  PlaneIcon,
  ReceiptIcon,
  ReceiptTextIcon,
  UserCheckIcon,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AreaChart } from '@/components/chart';
import { LoadingState } from '@/components/page-states';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { ApprovalsDto } from '@/lib/api/school-approvals-contract';
import { formatDay, formatTime } from '@/lib/format';
import { useCapabilities, useSchoolMe } from '@/lib/school-session';
import { cn } from '@/lib/utils';
import {
  daysIn,
  useAdmissions,
  useApprovals,
  useCollections,
  useHomeDates,
  useOutstanding,
  useRecentPayments,
  useTodayAttendance,
} from './home-data';
import { PrincipalWatch } from './principal-watch';

/** The keys that open a decision queue on GET /me/approvals (the Approvals entry's list). */
const DECISION_KEYS = [
  Capability.PAYMENT_VERIFY,
  Capability.COLLECTION_HANDOVER_CONFIRM,
  Capability.EXPENSE_APPROVE,
  Capability.STAFF_LEAVE_APPROVE,
  Capability.DOCUMENT_VERIFY,
  Capability.ATTENDANCE_STAFF_MANAGE,
  Capability.RESULT_APPROVE,
  Capability.CONCESSION_GRANT,
] as const;

/**
 * Home (asms-polaris-ui home.png, screens-web.md §3): what is waiting and today's few figures,
 * each a link to the screen where it is acted on ("everything on this screen is an action",
 * DESIGN-BRIEF §4 A). Every card asks only for what the user may read, so a teacher, the office and
 * the principal each see their own Home. A family login has its own pages and is sent there.
 */
export function HomeScreen() {
  const me = useSchoolMe();
  const router = useRouter();
  const family = me.data !== undefined && !me.data.capacities.includes('staff');
  const familyHome = me.data?.capacities.includes('guardian') ? '/my-children' : '/my-results';

  useEffect(() => {
    if (family) router.replace(familyHome);
  }, [family, familyHome, router]);

  if (!me.data || family) return <LoadingState />;
  return <StaffHome />;
}

function StaffHome() {
  const { can } = useCapabilities();
  const approvals = useApprovals(DECISION_KEYS.some((key) => can(key)));
  const attendance = useTodayAttendance();

  return (
    <div className="mx-auto max-w-200 pt-2.5">
      <h1 className="sr-only">Home</h1>
      <FilterChips present={attendance.data} />
      <Metrics present={attendance.data} />
      <ToDos approvals={approvals.data} attendance={attendance.data} loading={approvals.isPending && approvals.fetchStatus !== 'idle'} />
      <PrincipalWatch />
      <RecentActivity approvals={approvals.data} />
    </div>
  );
}

type TodayAttendance = ReturnType<typeof useTodayAttendance>['data'];

// ------------------------------------------------------------------------------- filter chips

const chip =
  'inline-flex h-7 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-sm font-medium text-text no-underline shadow-button hover:bg-nav-selected hover:shadow-button-hover';

function FilterChips({ present }: { present: TodayAttendance }) {
  const { today, month } = useHomeDates();
  const collections = useCollections();
  const monthTotal = collections.current.data?.total;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <span className="inline-flex h-7 items-center gap-1.5 px-1 text-sm font-medium text-text-secondary">
        <CalendarIcon className="size-4" aria-hidden="true" />
        Today, {formatDay(today)}
      </span>
      {present?.teachingDay && (
        <Link href="/attendance/summary" className={chip}>
          <span className="mx-0.5 size-2.5 rounded-full bg-success-fill ring-[2.5px] ring-success-surface" aria-hidden="true" />
          {present.present} present
        </Link>
      )}
      {collections.enabled && monthTotal !== undefined && (
        <Link href="/reports/collections" className={cn(chip, 'ml-auto')}>
          {monthLabel(month).split(' ')[0]} collected: {formatRupees(monthTotal)}
        </Link>
      )}
    </div>
  );
}

// ------------------------------------------------------------------------------------- metrics

function Metrics({ present }: { present: TodayAttendance }) {
  const { today, month, lastMonth, sameDayLastMonth, dayOfMonth } = useHomeDates();
  const collections = useCollections();
  const outstanding = useOutstanding();
  const admissions = useAdmissions();
  const attendanceShown = present !== undefined;
  if (!collections.enabled && !outstanding.enabled && !admissions.enabled && !attendanceShown) return null;

  const dayAmount = (rows: { key: string; amount: number }[] | undefined, day: string) =>
    rows?.find((row) => row.key === day)?.amount ?? 0;
  const todayAmount = collections.current.data && dayAmount(collections.current.data.rows, today);
  const lastAmount = collections.previous.data && dayAmount(collections.previous.data.rows, sameDayLastMonth);

  const length = Math.max(daysIn(month), daysIn(lastMonth));
  const series = (rows: { key: string; amount: number }[], period: string, upTo: number) =>
    Array.from({ length: upTo }, (_, i) => dayAmount(rows, `${period}-${String(i + 1).padStart(2, '0')}`));

  return (
    <Card className="gap-0 py-0">
      <div className="flex gap-1 px-2 pt-2 max-sm:flex-col">
        {collections.enabled && (
          <Metric
            label="Fees collected today"
            definition="Verified payments received today, by the date they were received."
            href="/reports/collections"
            selected
            value={todayAmount === undefined ? undefined : formatRupees(todayAmount)}
            delta={change(todayAmount, lastAmount)}
          />
        )}
        {present !== undefined && (
          <Metric
            label="Present today"
            definition="Students marked present or late in today's registers, out of every student on a roll."
            href="/attendance/summary"
            value={present.teachingDay ? String(present.present) : 'Not a teaching day'}
            detail={present.teachingDay ? `of ${present.roll}` : undefined}
          />
        )}
        {outstanding.enabled && (
          <Metric
            label="Outstanding fees"
            definition="Charges of this academic year not yet paid."
            href="/reports/outstanding"
            value={outstanding.query.data === undefined ? undefined : formatRupees(outstanding.query.data)}
          />
        )}
        {admissions.enabled && (
          <Metric
            label="Admissions this month"
            definition={`Students admitted since 1 ${monthLabel(month)}, against the same days of ${monthLabel(lastMonth)}.`}
            href="/students"
            value={admissions.current.data === undefined ? undefined : String(admissions.current.data)}
            delta={change(admissions.current.data, admissions.previous.data)}
          />
        )}
      </div>
      {collections.enabled && collections.current.data && collections.previous.data && (
        <div className="px-4 pt-1 pb-3">
          <AreaChart
            title={`Fees collected each day of ${monthLabel(month)}, against ${monthLabel(lastMonth)}`}
            primary={{ label: shortMonthLabel(month), values: series(collections.current.data.rows, month, dayOfMonth) }}
            compare={{ label: shortMonthLabel(lastMonth), values: series(collections.previous.data.rows, lastMonth, daysIn(lastMonth)) }}
            xLabels={Array.from({ length }, (_, i) => String(i + 1))}
            formatValue={formatRupees}
            formatTick={compactRupees}
          />
        </div>
      )}
      {!collections.enabled && <div className="pb-2" />}
    </Card>
  );
}

/** Percent change against the comparison figure; none when there is nothing to compare with. */
function change(current: number | undefined, previous: number | undefined) {
  if (current === undefined || previous === undefined || previous === 0) return undefined;
  return Math.round(((current - previous) / previous) * 100);
}

/** Axis ticks: `0`, `15K`, `1.5L`, as a school office reads them; the figures themselves are exact. */
function compactRupees(value: number): string {
  if (value >= 100_000) return `${Number((value / 100_000).toFixed(1))}L`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return String(value);
}

function Metric({
  label,
  definition,
  href,
  value,
  detail,
  delta,
  selected = false,
}: {
  label: string;
  definition: string;
  href: string;
  value: string | undefined;
  detail?: string;
  delta?: number;
  selected?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'min-w-0 flex-1 rounded-lg px-3 pt-2 pb-2.5 text-text no-underline hover:bg-surface-hover',
        selected && 'bg-surface-selected hover:bg-surface-selected',
      )}
    >
      <span className="inline-block border-b-[1.5px] border-dotted border-text-disabled text-sm leading-[18px]" title={definition}>
        {label}
      </span>
      <span className="mt-1 flex items-baseline gap-2 text-sm font-semibold tabular-nums">
        {value ?? <span className="text-text-secondary">—</span>}
        {detail && <span className="font-normal text-text-secondary">{detail}</span>}
        {delta !== undefined && delta !== 0 && <Delta value={delta} />}
      </span>
    </Link>
  );
}

function Delta({ value }: { value: number }) {
  const up = value > 0;
  const Icon = up ? ArrowUpRightIcon : ArrowDownRightIcon;
  return (
    <span className={cn('inline-flex items-center gap-px text-xs font-medium', up ? 'text-success-fill' : 'text-critical-text')}>
      <Icon className="size-3" aria-hidden="true" />
      <span className="sr-only">{up ? 'up' : 'down'} </span>
      {Math.abs(value)}%
    </span>
  );
}

// -------------------------------------------------------------------------------------- to-dos

type ToDo = { key: string; label: string; href: string; icon: LucideIcon };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/**
 * The decision queue (screens-web.md §3 item 3), in one row as home.png draws it: up to three,
 * or two and "+N more" to Approvals.
 */
function ToDos({
  approvals,
  attendance,
  loading,
}: {
  approvals: ApprovalsDto | undefined;
  attendance: TodayAttendance;
  loading: boolean;
}) {
  if (loading) return null;
  const items: ToDo[] = [];
  const add = (count: number | undefined, item: Omit<ToDo, 'label'> & { one: string; many: string }) => {
    if (count) items.push({ key: item.key, href: item.href, icon: item.icon, label: plural(count, item.one, item.many) });
  };
  add(approvals?.claims?.count, { key: 'claims', href: '/fees/claims', icon: FileUpIcon, one: 'fee slip to verify', many: 'fee slips to verify' });
  if (attendance?.teachingDay) {
    add(attendance.notMarked.length, { key: 'registers', href: '/attendance', icon: ClipboardCheckIcon, one: 'register not marked', many: 'registers not marked' });
  }
  add(approvals?.leave?.count, { key: 'leave', href: '/leave', icon: PlaneIcon, one: 'leave request', many: 'leave requests' });
  add(approvals?.expenses?.count, { key: 'expenses', href: '/expenses', icon: ReceiptIcon, one: 'expense to approve', many: 'expenses to approve' });
  add(approvals?.documents?.count, { key: 'documents', href: '/documents', icon: FileCheckIcon, one: 'document to verify', many: 'documents to verify' });
  add(approvals?.results?.count, { key: 'results', href: '/results/sheets', icon: GraduationCapIcon, one: 'result sheet to approve', many: 'result sheets to approve' });
  add(approvals?.handovers?.count, { key: 'handovers', href: '/fees/handovers', icon: HandCoinsIcon, one: 'cash handover', many: 'cash handovers' });
  add(approvals?.concessions?.count, { key: 'concessions', href: '/fees/concessions', icon: BadgePercentIcon, one: 'concession to decide', many: 'concessions to decide' });
  add(approvals?.corrections?.count, { key: 'corrections', href: '/results/corrections', icon: PencilLineIcon, one: 'mark correction', many: 'mark corrections' });
  add(approvals?.disputes?.count, { key: 'disputes', href: '/staff-attendance/disputes', icon: UserCheckIcon, one: 'attendance dispute', many: 'attendance disputes' });

  if (items.length === 0) {
    return (
      <p className="my-7 flex items-center gap-3 text-sm font-medium text-text-secondary before:h-px before:flex-1 before:bg-border-tertiary after:h-px after:flex-1 after:bg-border-tertiary">
        <CircleCheckIcon className="size-5 text-icon-secondary" aria-hidden="true" />
        All caught up
      </p>
    );
  }
  const shown = items.length > 3 ? items.slice(0, 2) : items;
  const more = items.length - shown.length;
  return (
    <nav aria-label="Waiting for you" className="my-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {shown.map(({ key, label, href, icon: Icon }) => (
        <Link key={key} href={href} className={cn(chip, 'h-8 gap-2 px-3')} data-testid={`home.todo.${key}`}>
          <Icon className="size-5 shrink-0 text-icon" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate">{label}</span>
        </Link>
      ))}
      {more > 0 && (
        <Link href="/approvals" className={cn(chip, 'h-8 px-3')}>
          +{more} more
        </Link>
      )}
    </nav>
  );
}

// ----------------------------------------------------------------------------- recent activity

type Activity = { key: string; at: string; node: React.ReactNode; icon: LucideIcon; tone?: 'success' };

/** The latest receipts and the deposit slips waiting, newest first (home.png "Recent activity"). */
function RecentActivity({ approvals }: { approvals: ApprovalsDto | undefined }) {
  const { today } = useHomeDates();
  const payments = useRecentPayments();
  const items: Activity[] = [];
  for (const p of payments.query.data?.data ?? []) {
    items.push({
      key: `payment-${p.id}`,
      at: p.verifiedAt,
      icon: ReceiptTextIcon,
      tone: 'success',
      node: (
        <>
          <span className="font-semibold">{formatRupees(p.amount)}</span> received from{' '}
          {p.payerGuardianId ? <Link href={`/guardians/${p.payerGuardianId}`}>{p.payerName}</Link> : p.payerName} by{' '}
          {PAYMENT_METHOD_LABELS[p.method]}
          {p.receipt && <> · receipt {p.receipt.receiptLabel}</>}
          {p.students.length > 0 && (
            <span className="block text-text-secondary">{p.students.map((s) => s.fullName).join(', ')}</span>
          )}
        </>
      ),
    });
  }
  for (const c of approvals?.claims?.items ?? []) {
    items.push({
      key: `claim-${c.id}`,
      at: c.createdAt,
      icon: FileUpIcon,
      node: (
        <>
          Deposit slip uploaded by {c.guardianName} for <Link href={`/students/${c.studentId}`}>{c.studentName}</Link> (
          {c.className}) · {formatRupees(c.claimedAmount)}{' '}
          <Badge variant="attention" progress="incomplete" className="ml-1">
            To verify
          </Badge>
        </>
      ),
    });
  }
  if (!payments.enabled && items.length === 0) return null;
  const rows = items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

  return (
    <Card className="gap-0 py-0">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold">Recent activity</h2>
        {payments.enabled && <Link href="/fees/payments" className="text-sm">View all</Link>}
      </div>
      <div className="px-2 pb-2">
        {payments.query.isPending && payments.enabled ? (
          <LoadingState rows={3} />
        ) : rows.length === 0 ? (
          <p className="px-2 pb-2 text-sm text-text-secondary">Nothing received yet.</p>
        ) : (
          <ul>
            {rows.map(({ key, at, node, icon: Icon, tone }) => (
              <li key={key} className="flex items-start gap-3 rounded-lg p-2 hover:bg-surface-hover">
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-lg',
                    tone === 'success' ? 'bg-success-surface text-success-fill' : 'bg-fill-secondary text-icon',
                  )}
                  aria-hidden="true"
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1 text-sm">{node}</div>
                <span className="pt-px text-xs whitespace-nowrap text-text-secondary">
                  {dayInSchool(at) === today ? formatTime(at) : formatDay(dayInSchool(at))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
