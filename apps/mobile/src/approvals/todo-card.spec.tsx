import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ApprovalsDto, DailySummaryDto } from '../api/contracts';
import { queryClient } from '../api/query-client';
import { resetDevice } from '../test/fake-api';
import { meFixture, TODAY } from '../test/fixtures';
import { eventually, renderSignedIn, setOnline } from '../test/screen';
import { dayTotals, TodayCard } from '../today/TodayCard';
import { ApprovalsTodoCard, waitingQueues } from './ApprovalsTodoCard';

// G3 (asms-polaris-ui mobile-app.md, the principal's Home): the To do card counts each queue with
// something waiting, from the Approvals tab's own read; the Today card totals the day's summary.

const APPROVALS = 'GET /api/v1/me/approvals';
const SUMMARY = 'GET /api/v1/attendance-reports/daily-summary';
const principal = meFixture({
  capabilities: ['payment.verify', 'collection.handover.confirm', 'expense.approve', 'staff.leave.approve'],
});
// The queues' rows are never read here: only the counts.
const queue = (count: number) => ({ count, items: [] });

function summaryRow(patch: Partial<DailySummaryDto> = {}): DailySummaryDto {
  return {
    absent: 2,
    classId: '20',
    className: 'Class 5',
    computedAt: '2026-10-04T04:00:00.000Z',
    date: TODAY,
    late: 1,
    mode: 'daily',
    onLeave: 0,
    partial: 1,
    present: 28,
    registersExpected: 1,
    registersRecorded: 1,
    rosterCount: 32,
    sectionId: '12',
    sectionName: 'A',
    stale: false,
    teachingDay: true,
    unrecorded: 0,
    ...patch,
  };
}

beforeEach(async () => {
  await resetDevice();
  setOnline(true);
});
afterEach(() => queryClient.clear());

test('waiting queues: only those with a count, in the tab order', () => {
  const data: ApprovalsDto = { leave: queue(2), claims: queue(3), expenses: queue(0) };
  expect(waitingQueues(data)).toEqual([
    { title: 'Deposit slips', count: 3 },
    { title: 'Staff leave', count: 2 },
  ]);
  expect(waitingQueues({})).toEqual([]);
});

test('To do: a row per waiting queue with its count and a total badge; a row opens Approvals', async () => {
  await renderSignedIn(<ApprovalsTodoCard />, principal, {
    [APPROVALS]: () => ({ status: 200, body: { claims: queue(3), leave: queue(1), expenses: queue(0) } }),
  });
  await eventually(() => expect(screen.getByTestId('home.todo.Deposit slips')).toHaveTextContent(/3/));
  expect(screen.getByTestId('home.todo')).toHaveTextContent(/4 waiting/);
  expect(screen.queryByTestId('home.todo.Expenses')).toBeNull();
  fireEvent.press(screen.getByTestId('home.todo.Staff leave'));
  expect(router.push).toHaveBeenCalledWith('/approvals');
});

test('To do: nothing waiting is "All caught up"; offline says approvals need a connection', async () => {
  await renderSignedIn(<ApprovalsTodoCard />, principal, { [APPROVALS]: () => ({ status: 200, body: {} }) });
  expect(await screen.findByTestId('home.todo.clear')).toHaveTextContent('All caught up.');
  setOnline(false);
  await eventually(() => expect(screen.getByTestId('home.todo')).toHaveTextContent(/Approvals need a connection/));
});

test('day totals: late arrivals are in school; registers and rosters add up', () => {
  expect(dayTotals([summaryRow(), summaryRow({ present: 30, late: 0, rosterCount: 31, registersRecorded: 0 })])).toEqual({
    inSchool: 59,
    roster: 63,
    recorded: 1,
    expected: 2,
  });
});

test('Today: registers recorded and children in school; more sections than a page sends to Today', async () => {
  await renderSignedIn(<TodayCard />, meFixture({ capabilities: ['attendance.student.view_all'] }), {
    [SUMMARY]: () => ({ status: 200, body: { data: [summaryRow()], page: 1, limit: 50, total: 1 } }),
  });
  await eventually(() => expect(screen.getByTestId('home.today.registers')).toHaveTextContent(/1 of 1/));
  expect(screen.getByTestId('home.today.inSchool')).toHaveTextContent(/29 of 32/);
});

test('Today: a partial first page never shows a partial count', async () => {
  await renderSignedIn(<TodayCard />, meFixture({ capabilities: ['attendance.student.view_all'] }), {
    [SUMMARY]: () => ({ status: 200, body: { data: [summaryRow()], page: 1, limit: 50, total: 51 } }),
  });
  await eventually(() => expect(screen.getByTestId('home.today.open')).toHaveTextContent(/Open Today for every section/));
  expect(screen.queryByTestId('home.today.inSchool')).toBeNull();
});
