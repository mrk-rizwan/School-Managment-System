import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ApprovalsDto, DailySummaryDto } from '../api/contracts';
import { queryClient } from '../api/query-client';
import { resetDevice } from '../test/fake-api';
import { meFixture, TODAY } from '../test/fixtures';
import { eventually, renderSignedIn, setOnline } from '../test/screen';
import { inSchool, TodayCard } from '../today/TodayCard';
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
    { title: 'Deposit slips', count: 3, web: false },
    { title: 'Staff leave', count: 2, web: false },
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

const UNRECORDED = 'GET /api/v1/attendance-registers';
const missing = (total: number) => ({ status: 200, body: { data: [], page: 1, limit: 25, total } });
const viewer = meFixture({ capabilities: ['attendance.student.view_all'] });

test('in school: present plus late arrivals', () => {
  expect(inSchool([summaryRow(), summaryRow({ present: 30, late: 0 })])).toBe(59);
  expect(inSchool([])).toBe(0);
});

test('Today: the missing registers come from the unrecorded read, never from the summary (audit: 3 done of 20)', async () => {
  // Three sections have marked (three summary rows); seventeen have not, so they have no summary row.
  await renderSignedIn(<TodayCard />, viewer, {
    [UNRECORDED]: () => missing(17),
    [SUMMARY]: () => ({
      status: 200,
      body: { data: [summaryRow(), summaryRow({ sectionId: '13' }), summaryRow({ sectionId: '14' })], page: 1, limit: 50, total: 3 },
    }),
  });
  await eventually(() => expect(screen.getByTestId('home.today.registers')).toHaveTextContent(/Registers not recorded.*17/));
  expect(screen.getByTestId('home.today.inSchool')).toHaveTextContent(/87/);
  expect(screen.getByTestId('home.today')).not.toHaveTextContent(/of 3/);
});

test('Today: nothing marked yet is not "0 of 0"; every register recorded says so', async () => {
  await renderSignedIn(<TodayCard />, viewer, {
    [UNRECORDED]: () => missing(20),
    [SUMMARY]: () => ({ status: 200, body: { data: [], page: 1, limit: 50, total: 0 } }),
  });
  await eventually(() => expect(screen.getByTestId('home.today.registers')).toHaveTextContent(/20/));
  expect(screen.queryByTestId('home.today.inSchool')).toBeNull();
  expect(screen.getByTestId('home.today')).not.toHaveTextContent(/0 of 0/);
});

test('Today: a summary larger than one page shows no in-school sum', async () => {
  await renderSignedIn(<TodayCard />, viewer, {
    [UNRECORDED]: () => missing(0),
    [SUMMARY]: () => ({ status: 200, body: { data: [summaryRow()], page: 1, limit: 50, total: 51 } }),
  });
  await eventually(() => expect(screen.getByTestId('home.today.registers')).toHaveTextContent('Every register is recorded'));
  expect(screen.queryByTestId('home.today.inSchool')).toBeNull();
});

test('To do: concessions and mark corrections count too, decided on the web (audit)', async () => {
  await renderSignedIn(<ApprovalsTodoCard />, principal, {
    [APPROVALS]: () => ({ status: 200, body: { claims: queue(0), concessions: queue(2), corrections: queue(1) } }),
  });
  await eventually(() => expect(screen.getByTestId('home.todo.Concessions')).toHaveTextContent(/Decide on the web console.*2/));
  expect(screen.getByTestId('home.todo.Mark corrections')).toHaveTextContent(/1/);
  expect(screen.getByTestId('home.todo')).toHaveTextContent(/3 waiting/);
  expect(screen.queryByTestId('home.todo.clear')).toBeNull();
});
