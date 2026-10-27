import { test } from '@playwright/test';
import { mockSchoolApi, open, PRINCIPAL_ME, TEACHER_ME } from './support/wave-e';
import type { StudentDto } from '../lib/api/school-students-contract';
import { homeHandler } from './support/home';
import { charge, studentRecordHandler } from './support/student-record';

// Fidelity captures for the side-by-side check against the approved mockups
// (.claude/skills/asms-polaris-ui/references/fidelity-checklist.md). Not an assertion: a person
// compares the pictures. Opt in with ASMS_CAPTURE=1; the PNGs land in test-results/fidelity/.
// Pixel baselines (toHaveScreenshot) are added per mocked-up screen, generated on Linux so CI
// can compare them.
test.skip(!process.env.ASMS_CAPTURE, 'set ASMS_CAPTURE=1 to capture fidelity screenshots');

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
];

for (const size of SIZES) {
  test(`empty shell at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: ({ method, path }) =>
        method === 'GET' && path === '/me/inbox'
          ? { status: 200, body: { data: [], page: 1, limit: 25, total: 0 } }
          : undefined,
    });
    await open(page, '/inbox');
    await page.screenshot({ path: `test-results/fidelity/shell-${size.width}.png` });
  });
}

for (const size of SIZES) {
  test(`home at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: homeHandler() });
    await open(page, '/');
    await page.screenshot({ path: `test-results/fidelity/home-${size.width}.png` });
  });
}

// DESIGN-BRIEF.md §5.1, Green Valley School's students list.
const SAMPLE_STUDENTS: [string, string, string, number, StudentDto['status'], boolean][] = [
  ['1042', 'Hamza Ali', 'Class 6|A', 14, 'active', false],
  ['1007', 'Fatima Noor', 'Class 6|A', 9, 'active', false],
  ['1118', 'Usman Tariq', 'Class 6|A', 22, 'active', true],
  ['0987', 'Maryam Khan', 'Class 6|B', 3, 'active', false],
  ['1063', 'Ali Raza', 'Class 6|B', 11, 'suspended', false],
  ['1021', 'Hira Shahid', 'Class 6|B', 17, 'active', false],
  ['1135', 'Ahmed Farooq', 'Class 7|A', 5, 'active', false],
  ['0954', 'Zainab Qureshi', 'Class 8|A', 2, 'active', false],
  ['1149', 'Muhammad Abdullah bin Tariq Chaudhry', 'Class 5|B', 1, 'active', false],
  ['1002', 'Areeba Siddiqui', 'Class 9|A', 12, 'active', false],
  ['1177', 'Saad Butt', 'Nursery|A', 4, 'active', true],
];
const sampleStudents: StudentDto[] = SAMPLE_STUDENTS.map(([admissionNo, fullName, place, rollNo, status, docs], i) => {
  const [className, sectionName] = place.split('|');
  return {
    id: `s${i}`,
    admissionNo,
    fullName,
    gender: 'male',
    dateOfBirth: '2014-05-04',
    hasBForm: true,
    bFormMasked: null,
    status,
    admittedOn: '2024-04-01',
    current: { enrolmentId: `e${i}`, academicYearId: 'y1', academicYearName: '2026-27', classId: 'c5', className, sectionId: 'sec-a', sectionName, rollNo },
    userId: i % 3 === 0 ? `u${i}` : null,
    createdAt: '2024-04-01T05:00:00.000Z',
    updatedAt: '2024-04-01T05:00:00.000Z',
    documentsIncomplete: docs || null,
  };
});

for (const size of SIZES) {
  test(`students at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: ({ method, path }) =>
        method === 'GET' && path === '/students'
          ? { status: 200, body: { data: sampleStudents, page: 1, limit: 25, total: 438 } }
          : undefined,
    });
    await open(page, '/students');
    await page.screenshot({ path: `test-results/fidelity/students-${size.width}.png` });
  });
}

for (const size of SIZES) {
  test(`student record at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: studentRecordHandler });
    await open(page, '/students/st1');
    await page.screenshot({ path: `test-results/fidelity/student-${size.width}.png` });
  });
}

// The counter for Imran Ali's family (DESIGN-BRIEF.md §5.2, §5.6).
const family = (studentId: string, fullName: string, className: string, owed: number[]) => ({
  studentId,
  fullName,
  className,
  enrolmentId: `e-${studentId}`,
  academicYearId: 'y1',
  academicYearName: '2026-27',
  academicYearClosed: false,
  advance: 0,
  outstanding: owed.reduce((a, b) => a + b, 0),
  openCharges: owed.map((amount, i) => ({
    ...charge(`${studentId}-${i}`, i === 0 ? '2026-10' : '2026-09', amount, 'open', amount),
    studentId,
    studentName: fullName,
    description: `Tuition ${i === 0 ? 'October' : 'September'} 2026`,
  })),
});
const DUES = {
  guardianId: 'g1',
  fullName: 'Imran Ali',
  children: [family('st1', 'Hamza Ali', 'Class 6 A', [4500, 4500]), family('st2', 'Sara Ali', 'Class 3 B', [3500])],
};

for (const size of SIZES) {
  test(`fee counter at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: ({ method, path }) => {
        if (method === 'GET' && path === '/guardians') return { status: 200, body: { data: [{ id: 'g1', fullName: 'Imran Ali', phone: '0300 4561237' }], page: 1, limit: 10, total: 1 } };
        if (method === 'GET' && path === '/guardians/g1/dues') return { status: 200, body: DUES };
        if (method === 'POST' && path === '/payments/preview') {
          return {
            status: 200,
            body: {
              allocations: [
                { chargeId: 'st1-1', studentId: 'st1', studentName: 'Hamza Ali', feeHeadName: 'Tuition', period: '2026-09', amount: 4500, fromAdvance: false },
                { chargeId: 'st2-0', studentId: 'st2', studentName: 'Sara Ali', feeHeadName: 'Tuition', period: '2026-10', amount: 3500, fromAdvance: false },
              ],
              remainder: 0,
            },
          };
        }
        return undefined;
      },
    });
    await open(page, '/fees/counter');
    await page.getByLabel('Guardian').fill('Imran');
    await page.getByRole('button', { name: /Imran Ali/ }).click();
    await page.getByLabel('Amount (Rs)').fill('8000');
    await page.getByRole('button', { name: 'Preview' }).click();
    await page.getByText('Where the money goes').waitFor();
    await page.screenshot({ path: `test-results/fidelity/fee-counter-${size.width}.png`, fullPage: true });
  });
}

// Class 6 A's register, being taken (DESIGN-BRIEF.md §5.8).
const ROSTER = ['Abdul Rehman', 'Amna Shah', 'Bilal Qureshi', 'Danish Iqbal', 'Fatima Noor', 'Faisal Khan', 'Hamza Ali', 'Hassan Raza', 'Iqra Malik', 'Junaid Ahmed', 'Kiran Butt', 'Usman Tariq'];
const REGISTER_VIEW = {
  section: { id: 'sec-a', name: 'A', classId: 'c6', className: 'Class 6', academicYearId: 'y1', attendanceMode: 'daily' },
  date: '2026-10-06',
  period: 1,
  periodsPerDay: 8,
  teachingDay: true,
  register: null,
  roster: ROSTER.map((name, i) => ({
    enrolmentId: `e${i + 1}`,
    studentId: `s${i + 1}`,
    studentFullName: name,
    rollNo: i + 1,
    onRoster: true,
    mark: null,
    alert: null,
  })),
  canSubmit: true,
  amendable: true,
  callerRole: 'class_teacher',
};

for (const size of SIZES) {
  test(`attendance register at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, {
      me: TEACHER_ME,
      handler: ({ method, path }) =>
        method === 'GET' && path === '/sections/sec-a/register' ? { status: 200, body: REGISTER_VIEW } : undefined,
    });
    await open(page, '/attendance/register?section=sec-a');
    await page.getByRole('button', { name: 'Mark the rest present' }).click();
    for (const [name, status] of [['Bilal Qureshi', 'Absent'], ['Danish Iqbal', 'Late'], ['Hassan Raza', 'On leave'], ['Junaid Ahmed', 'Absent']]) {
      await page.getByRole('radiogroup', { name: `Attendance for ${name}` }).getByRole('radio', { name: status }).click();
    }
    await page.getByLabel('Arrival time of Danish Iqbal').fill('08:40');
    await page.screenshot({ path: `test-results/fidelity/attendance-${size.width}.png` });
  });
}
