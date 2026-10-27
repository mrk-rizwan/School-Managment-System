import { test } from '@playwright/test';
import { mockSchoolApi, open, PRINCIPAL_ME } from './support/wave-e';
import type { StudentDto } from '../lib/api/school-students-contract';
import { homeHandler } from './support/home';
import { studentRecordHandler } from './support/student-record';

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
