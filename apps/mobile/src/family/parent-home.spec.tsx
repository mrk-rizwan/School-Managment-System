import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { MyChargeDto, MyDuesDto } from '../api/contracts';
import { queryClient } from '../api/query-client';
import { resetDevice } from '../test/fake-api';
import { guardianMe, studentAttendance, TODAY } from '../test/fixtures';
import { eventually, renderSignedIn, setOnline } from '../test/screen';
import { isOverdue } from '../fees/fees';
import { initials, ParentHome, StudentHomeCard } from './ParentHome';

// G3 (asms-polaris-ui mobile-app.md, parent-app.png): the parent's Home — a card per child with
// today's attendance, this month and the fees owed, from the same cached reads as the child's screens.

function charge(patch: Partial<MyChargeDto> = {}): MyChargeDto {
  return {
    id: 'ch1',
    academicYearId: '3',
    feeHeadName: 'Tuition',
    kind: 'generated',
    period: '2026-09',
    description: 'Tuition September 2026',
    dueOn: '2000-01-10',
    grossAmount: 3000,
    concessionAmount: 0,
    amount: 3000,
    paidAmount: 0,
    creditedAmount: 0,
    outstanding: 3000,
    status: 'open',
    ...patch,
  };
}

function dues(patch: Partial<MyDuesDto> = {}): MyDuesDto {
  return {
    studentId: '501',
    academicYearId: null,
    outstanding: 3000,
    advance: 0,
    nextDueOn: null,
    charges: [charge()],
    claimsAccepted: true,
    ...patch,
  };
}

beforeEach(async () => {
  await resetDevice();
  setOnline(true);
});
afterEach(() => queryClient.clear());

test('overdue: an open charge with something owed whose due date has passed', () => {
  expect(isOverdue(dues(), TODAY)).toBe(true);
  expect(isOverdue(dues({ charges: [charge({ dueOn: '2999-01-10' })] }), TODAY)).toBe(false);
  expect(isOverdue(dues({ charges: [charge({ outstanding: 0, status: 'settled' })] }), TODAY)).toBe(false);
  expect(isOverdue(dues({ charges: [charge({ status: 'waived' })] }), TODAY)).toBe(false);
});

test('initials: first and last word, upper case', () => {
  expect(initials('Ali Raza')).toBe('AR');
  expect(initials('green valley public school')).toBe('GS');
  expect(initials('Sara')).toBe('S');
});

test("a child's card: class, today in words, this month, the fees owed and Overdue; Fees opens the child's fees", async () => {
  const me = guardianMe();
  await renderSignedIn(<ParentHome linked={me.children} />, me, {
    'GET /api/v1/me/children/501/attendance': () => ({ status: 200, body: studentAttendance() }),
    'GET /api/v1/me/children/501/dues': () => ({ status: 200, body: dues() }),
  });
  const card = await screen.findByTestId('home.child.501');
  expect(card).toHaveTextContent(/Ali Raza/);
  expect(card).toHaveTextContent(/Class 5 A/);
  await eventually(() => expect(screen.getByTestId('home.child.501.today')).toHaveTextContent('Absent'));
  expect(card).toHaveTextContent(/66.7%/);
  await eventually(() => expect(screen.getByTestId('home.child.501.owed')).toHaveTextContent('Rs 3,000'));
  expect(screen.getByTestId('home.child.501.overdue')).toHaveTextContent('Overdue');
  fireEvent.press(screen.getByTestId('home.child.501.fees'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/children/[studentId]/fees',
    params: { studentId: '501' },
  });
});

test('nothing owed: no Overdue badge', async () => {
  const me = guardianMe();
  await renderSignedIn(<ParentHome linked={me.children} />, me, {
    'GET /api/v1/me/children/501/attendance': () => ({ status: 200, body: studentAttendance() }),
    'GET /api/v1/me/children/501/dues': () => ({
      status: 200,
      body: dues({ outstanding: 0, charges: [charge({ outstanding: 0, status: 'settled' })] }),
    }),
  });
  await eventually(() => expect(screen.getByTestId('home.child.501.owed')).toHaveTextContent('Rs 0'));
  expect(screen.queryByTestId('home.child.501.overdue')).toBeNull();
});

test("the student's own card: today and this month; no fee figure and no dues request (rule 28)", async () => {
  const student = guardianMe({ id: '81', fullName: 'Ali Raza', roles: ['student'], capacities: ['student'], children: [] });
  const { fake } = await renderSignedIn(<StudentHomeCard />, student, {
    'GET /api/v1/me/student/attendance': () => ({ status: 200, body: studentAttendance() }),
  });
  await eventually(() => expect(screen.getByTestId('home.student.today')).toHaveTextContent('Absent'));
  expect(screen.getByTestId('home.student')).toHaveTextContent(/66.7%/);
  expect(screen.getByTestId('home.student')).not.toHaveTextContent(/Rs|Fee|owed/i);
  expect(fake.calls.some((c) => c.path.includes('dues'))).toBe(false);
  fireEvent.press(screen.getByTestId('home.student.timetable'));
  expect(router.push).toHaveBeenCalledWith('/student/timetable');
});
