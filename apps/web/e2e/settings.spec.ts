import { expect as baseExpect, test } from '@playwright/test';
import type { SchoolSettingsDto } from '../lib/api/school-messaging-contract';
import { FINANCE_SETTINGS } from './support/settings';
import {
  OFFICE_ME,
  PRINCIPAL_ME,
  STAMP,
  TABLET,
  TEACHER_ME,
  calls,
  errorBody,
  expectNoSidewaysScroll,
  mockSchoolApi,
  open,
  type Handler,
} from './support/wave-e';

// The settings screen in the approved layout (asms-polaris-ui mockups/settings.html): the section
// list hides what the user cannot open, School settings is one form saved from the save bar, a
// refused save lands on its field, and below 1024px the list is its own page.

const expect = baseExpect.configure({ timeout: 15_000 });

const settings = (extra: Partial<SchoolSettingsDto> = {}): SchoolSettingsDto => ({
  ...FINANCE_SETTINGS,
  feeDueDay: 10,
  studentLoginEnabled: false,
  periodsPerDay: 8,
  weeklyOffDays: [0],
  attendanceAmendWindowDays: 3,
  registerDeadlineTime: '10:00',
  absenceAlertTime: '09:30',
  lateAdviceEnabled: false,
  lateCountsAs: 'present',
  lateCutoffTime: null,
  leaveCountsAs: 'excused',
  smsMonthlyCap: 500,
  smsAllowedTypes: ['absence_alert'],
  remarkDefaultVisibility: 'guardian',
  remarkNotifyGuardians: false,
  updatedAt: STAMP,
  ...extra,
});

const settingsHandler: Handler = ({ method, path }) =>
  method === 'GET' && path === '/school/settings' ? { status: 200, body: settings() } : undefined;

const sectionLinks = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Settings sections' }).getByRole('link');

test('the section list shows every section to the principal, grouped as in the mockup', async ({ page }) => {
  await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: settingsHandler });
  await open(page, '/settings');
  await expect(sectionLinks(page)).toHaveText([
    'School settings',
    'Messaging',
    'Payment accounts',
    'Biometric device',
    'Academic structure',
    'Fee heads',
    'User accounts',
    'Roles and permissions',
    'Audit log',
    'Imports',
    'Subscription',
    'Support access',
  ]);
  // The sections that live elsewhere are links to their own pages; fee heads stay under Fees.
  await expect(sectionLinks(page).filter({ hasText: 'Fee heads' })).toHaveAttribute('href', '/fees/heads');
  await expect(sectionLinks(page).filter({ hasText: 'Audit log' })).toHaveAttribute('href', '/audit');
  await expect(sectionLinks(page).filter({ hasText: 'School settings' })).toHaveAttribute('aria-current', 'page');
  // The sidebar has one Settings entry, lit, with no sub-items under it.
  await expect(page.getByRole('link', { name: 'Settings', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('the section list hides what the user cannot open, not greyed', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, { me: OFFICE_ME });
  await open(page, '/settings');
  const links = sectionLinks(page);
  await expect(links.filter({ hasText: 'Academic structure' })).toBeVisible();
  for (const hidden of ['School settings', 'Messaging', 'Biometric device', 'Audit log', 'Imports', 'Subscription', 'Support access']) {
    await expect(links.filter({ hasText: hidden })).toHaveCount(0);
  }
  // Office staff do not change school settings: the section says so, and nothing is read.
  await expect(page.getByText('School settings are changed by the principal.')).toBeVisible();
  expect(calls(requests, 'GET', '/school/settings')).toHaveLength(0);

  await page.unrouteAll({ behavior: 'wait' });
  await mockSchoolApi(page, { me: TEACHER_ME });
  await open(page, '/settings');
  await expect(sectionLinks(page)).toHaveText(['Academic structure']);
  await expect(page.getByText('You do not have access')).toBeVisible();
});

test('editing shows the save bar with the changed fields marked; Save sends the same PATCH', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, {
    me: PRINCIPAL_ME,
    handler: settingsHandler,
    replies: {
      'PATCH /school/settings': {
        status: 200,
        body: settings({ feeDueDay: 5, studentLoginEnabled: true, updatedAt: '2026-10-02T05:00:00.000Z' }),
      },
    },
  });
  await open(page, '/settings');
  const bar = page.getByTestId('save-bar');
  await expect(bar).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Save/ })).toHaveCount(0);
  await expect(page.getByText(/^Last saved /)).toBeVisible();

  await page.getByLabel('Fee due day').selectOption('5');
  await expect(bar).toContainText('Unsaved changes · 1 setting changed');
  await page.getByLabel('Students can sign in').check();
  await expect(bar).toContainText('2 settings changed');
  await expect(page.getByTestId('changed-mark')).toHaveCount(2);

  // Unsaved edits hold the section list: the bar says why.
  await page.getByRole('navigation', { name: 'Settings sections' }).getByRole('link', { name: 'Messaging' }).click();
  await expect(bar).toContainText('Save or discard your changes first');
  await expect(page).toHaveURL(/\/settings$/);

  await bar.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();
  await expect(bar).toHaveCount(0);
  await expect(page.getByTestId('changed-mark')).toHaveCount(0);
  expect(calls(requests, 'PATCH', '/school/settings').map((r) => r.postDataJSON())).toEqual([
    { feeDueDay: 5, studentLoginEnabled: true },
  ]);
});

test('Discard puts the saved values back and sends nothing', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: settingsHandler });
  await open(page, '/settings');
  await page.getByLabel('Overdue reminder every').fill('21');
  await page.getByTestId('save-bar').getByRole('button', { name: 'Discard' }).click();
  await expect(page.getByTestId('save-bar')).toHaveCount(0);
  await expect(page.getByLabel('Overdue reminder every')).toHaveValue('14');
  expect(calls(requests, 'PATCH', '/school/settings')).toHaveLength(0);
});

test('a refused save shows the field error and keeps the save bar', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, {
    me: PRINCIPAL_ME,
    handler: settingsHandler,
    replies: {
      'PATCH /school/settings': {
        status: 422,
        body: errorBody('VALIDATION_FAILED', 'The request is not valid.', {
          fields: [{ path: 'lateFeeGraceDays', code: 'OUT_OF_RANGE', message: 'Enter a number of days from 0 to 30.' }],
        }),
      },
    },
  });
  await open(page, '/settings');
  // Out of range in the browser first: nothing is sent.
  await page.getByLabel('Charge a late fee').check();
  await page.getByLabel('Late fee amount').fill('200');
  await page.getByLabel('Grace days after the due day').fill('45');
  const bar = page.getByTestId('save-bar');
  await bar.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Enter a number of days from 0 to 30.')).toBeVisible();
  await expect(page.getByLabel('Grace days after the due day')).toHaveAttribute('aria-invalid', 'true');
  expect(calls(requests, 'PATCH', '/school/settings')).toHaveLength(0);

  // The API refuses a value the browser let through: the message lands on its field.
  await page.getByLabel('Grace days after the due day').fill('20');
  await bar.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => calls(requests, 'PATCH', '/school/settings').length).toBe(1);
  expect(calls(requests, 'PATCH', '/school/settings')[0].postDataJSON()).toEqual({
    lateFeeEnabled: true,
    lateFeeAmount: 200,
    lateFeeGraceDays: 20,
  });
  await expect(page.getByText('Enter a number of days from 0 to 30.')).toBeVisible();
  await expect(bar).toBeVisible();
});

test('below 1024px the list is its own page and a section opens full width with a back arrow', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: settingsHandler });
  await open(page, '/settings');
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.getByLabel('Fee due day')).toBeHidden();
  await expectNoSidewaysScroll(page);

  await sectionLinks(page).filter({ hasText: 'School settings' }).click();
  await expect(page).toHaveURL(/\/settings\/school$/);
  await expect(page.getByRole('heading', { name: 'School settings' })).toBeVisible();
  await expect(page.getByLabel('Fee due day')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Settings sections' })).toBeHidden();
  await expectNoSidewaysScroll(page);

  await page.getByRole('link', { name: 'Back to settings' }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole('navigation', { name: 'Settings sections' })).toBeVisible();
});
