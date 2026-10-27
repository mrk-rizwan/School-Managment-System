'use client';

import { addDaysTo, addMonths, Capability, dayOfPeriod, yearMonthOf } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/client';
import { approvalsApi } from '@/lib/api/school-approvals-contract';
import { todayInSchool } from '@/lib/format';
import { useCapabilities } from '@/lib/school-session';
import { useDefaultYearId } from '../reports/_lib/reports-ui';

/**
 * The reads behind Home (asms-polaris-ui screens-web.md §3), each from an endpoint the console
 * already uses and each run only when the user holds a key that reads it: nothing here is a new
 * figure, and a figure the user may not read is not asked for.
 */

const homeKey = ['school', 'home'] as const;
// The Approvals page reads the same document: one cache entry, so a decision there shows here.
export const approvalsKey = ['school', 'approvals'] as const;

/** Every page of a list (the API pages at 50), up to `maxPages`: a school's sections fit easily. */
async function allPages<T>(read: (page: number) => Promise<{ data: T[]; total: number; limit: number }>, maxPages = 20) {
  const rows: T[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const result = await read(page);
    rows.push(...result.data);
    if (page * result.limit >= result.total) break;
  }
  return rows;
}

/** The days of a `YYYY-MM` period. */
export const daysIn = (yearMonth: string) => Number(addDaysTo(`${addMonths(yearMonth, 1)}-01`, -1).slice(8, 10));

export function useHomeDates() {
  const today = todayInSchool();
  const month = yearMonthOf(today);
  const lastMonth = addMonths(month, -1);
  const dayOfMonth = Number(today.slice(8, 10));
  // The same day last month, or that month's last day when it is shorter.
  const sameDayLastMonth = dayOfPeriod(lastMonth, Math.min(dayOfMonth, daysIn(lastMonth)));
  return { today, month, lastMonth, dayOfMonth, sameDayLastMonth };
}

/** Collections by day, this month and last (finance.report.view). */
export function useCollections() {
  const { can } = useCapabilities();
  const { today, month, lastMonth } = useHomeDates();
  const enabled = can(Capability.FINANCE_REPORT_VIEW);
  const byDay = (from: string, to: string) =>
    unwrap(
      approvalsApi.GET('/api/v1/finance-reports/collections', {
        params: { query: { receivedFrom: from, receivedTo: to, groupBy: 'day' } },
      }),
    );
  const current = useQuery({
    queryKey: [...homeKey, 'collections', month, today],
    queryFn: () => byDay(`${month}-01`, today),
    enabled,
  });
  const previous = useQuery({
    queryKey: [...homeKey, 'collections', lastMonth],
    queryFn: () => byDay(`${lastMonth}-01`, dayOfPeriod(lastMonth, daysIn(lastMonth))),
    enabled,
  });
  return { enabled, current, previous };
}

/** Outstanding this academic year (finance.report.view). */
export function useOutstanding() {
  const { can } = useCapabilities();
  const yearId = useDefaultYearId('');
  const enabled = can(Capability.FINANCE_REPORT_VIEW);
  const query = useQuery({
    queryKey: [...homeKey, 'outstanding', yearId],
    queryFn: async () =>
      (await unwrap(approvalsApi.GET('/api/v1/finance-reports/outstanding', { params: { query: { academicYearId: yearId } } }))).total,
    enabled: enabled && yearId !== '',
  });
  return { enabled, query };
}

/** New admissions this month and in the same days of last month (student.view). */
export function useAdmissions() {
  const { can } = useCapabilities();
  const { today, month, lastMonth, sameDayLastMonth } = useHomeDates();
  const enabled = can(Capability.STUDENT_VIEW);
  const count = (from: string, to: string) =>
    unwrap(
      approvalsApi.GET('/api/v1/students', {
        params: { query: { page: 1, limit: 1, admittedOnFrom: from, admittedOnTo: to } },
      }),
    ).then((page) => page.total);
  const current = useQuery({
    queryKey: [...homeKey, 'admissions', month, today],
    queryFn: () => count(`${month}-01`, today),
    enabled,
  });
  const previous = useQuery({
    queryKey: [...homeKey, 'admissions', lastMonth, sameDayLastMonth],
    queryFn: () => count(`${lastMonth}-01`, sameDayLastMonth),
    enabled,
  });
  return { enabled, current, previous };
}

/**
 * Today's attendance (attendance.student.view_all or .mark; a teacher's rows are their sections):
 * whether today is a teaching day, the sections whose register is not in, and how many of the
 * roll are present (late counts as present here, as the registers console counts it).
 */
export function useTodayAttendance() {
  const { can } = useCapabilities();
  const { today } = useHomeDates();
  const enabled = can(Capability.ATTENDANCE_STUDENT_VIEW_ALL) || can(Capability.ATTENDANCE_STUDENT_MARK);
  return useQuery({
    queryKey: [...homeKey, 'attendance', today],
    enabled,
    queryFn: async () => {
      const calendar = await unwrap(
        approvalsApi.GET('/api/v1/calendar/teaching-days', { params: { query: { dateFrom: today, dateTo: today } } }),
      );
      if (calendar.teachingDays === 0) return { teachingDay: false as const };
      const registers = await allPages((page) =>
        unwrap(approvalsApi.GET('/api/v1/attendance-registers', { params: { query: { page, limit: 50, date: today } } })),
      );
      const summaries = await allPages((page) =>
        unwrap(
          approvalsApi.GET('/api/v1/attendance-reports/daily-summary', {
            params: { query: { page, limit: 50, dateFrom: today, dateTo: today } },
          }),
        ),
      );
      return {
        teachingDay: true as const,
        roll: registers.reduce((sum, r) => sum + r.rosterCount, 0),
        present: summaries.reduce((sum, s) => sum + s.present + s.late + s.partial, 0),
        notMarked: registers.filter((r) => r.rosterCount > 0 && !r.recorded),
      };
    },
  });
}

/** The decision queues the user holds (GET /me/approvals answers only those). */
export function useApprovals(enabled: boolean) {
  return useQuery({
    queryKey: approvalsKey,
    queryFn: () => unwrap(approvalsApi.GET('/api/v1/me/approvals')),
    enabled,
    staleTime: 0,
  });
}

/** The latest receipts (payment.record or fee.statement.view). */
export function useRecentPayments() {
  const { can } = useCapabilities();
  const enabled = can(Capability.PAYMENT_RECORD) || can(Capability.FEE_STATEMENT_VIEW);
  const query = useQuery({
    queryKey: [...homeKey, 'payments'],
    queryFn: () =>
      unwrap(approvalsApi.GET('/api/v1/payments', { params: { query: { page: 1, limit: 5, status: 'verified' } } })),
    enabled,
  });
  return { enabled, query };
}
