import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { MyStaffTimetableDto } from '../api/contracts';
import { queryClient } from '../api/query-client';
import { addDays, mondayOf } from '../platform/dates';
import { resetDevice } from '../test/fake-api';
import { assignment, teacherMe, TODAY } from '../test/fixtures';
import { eventually, renderSignedIn, setOnline } from '../test/screen';
import { todaysPeriods, YourDayCard } from './YourDayCard';

// G3 (asms-polaris-ui mobile-app.md, the teacher's Home): "Your day" lists today's timetabled
// periods from the teacher's week (online only), each opening its register.

const MONDAY = mondayOf(TODAY);
type Period = MyStaffTimetableDto['days'][number]['periods'][number];

const slot = (patch: Partial<Period> = {}): Period => ({
  period: 2,
  sectionId: '12',
  sectionName: 'A',
  classId: '20',
  className: 'Class 5',
  subjectName: 'English',
  room: '4',
  kind: 'slot',
  substitutedByName: null,
  ...patch,
});

const staffWeek = (todays: Period[], teachingDay = true): MyStaffTimetableDto => ({
  weekOf: MONDAY,
  periodsPerDay: 8,
  days: Array.from({ length: 7 }, (_, i) => {
    const date = addDays(MONDAY, i);
    const isToday = date === TODAY;
    return {
      date,
      weekday: (i + 1) % 7,
      teachingDay: isToday ? teachingDay : i < 6,
      periods: isToday ? todays : [slot({ period: 1, sectionId: '99' })],
    };
  }),
});

const TIMETABLE = 'GET /api/v1/me/staff/timetable';
const teacher = teacherMe({
  capabilities: ['attendance.student.mark'],
  assignments: [assignment({ attendanceMode: 'period' })],
});

beforeEach(async () => {
  await resetDevice();
  setOnline(true);
});
afterEach(() => queryClient.clear());

test("today's periods in order; null when today is outside the week", () => {
  const week = staffWeek([slot({ period: 3 }), slot({ period: 1 })]);
  expect(todaysPeriods(week, TODAY)?.periods.map((p) => p.period)).toEqual([1, 3]);
  expect(todaysPeriods(week, '1999-01-01')).toBeNull();
});

test('a row per period today with class, subject and room; a tap opens its register', async () => {
  await renderSignedIn(<YourDayCard />, teacher, {
    [TIMETABLE]: () => ({ status: 200, body: staffWeek([slot()]) }),
  });
  const row = await screen.findByTestId('home.yourDay.2.12');
  expect(row).toHaveTextContent(/Period 2 · Class 5 A/);
  expect(row).toHaveTextContent(/English · Room 4/);
  expect(screen.queryByTestId('home.yourDay.1.99')).toBeNull();
  fireEvent.press(row);
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/classes/[sectionId]/register',
    params: { sectionId: '12', date: TODAY, period: '2' },
  });
});

test('a day without periods says so; offline says the timetable needs a connection', async () => {
  await renderSignedIn(<YourDayCard />, teacher, {
    [TIMETABLE]: () => ({ status: 200, body: staffWeek([], false) }),
  });
  expect(await screen.findByTestId('home.yourDay.none')).toHaveTextContent('Not a teaching day.');
  setOnline(false);
  await eventually(() => expect(screen.getByTestId('home.yourDay')).toHaveTextContent(/needs a connection/));
});
