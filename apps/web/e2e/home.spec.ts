import { expect as baseExpect, test } from '@playwright/test';
import type { MeDto } from '../lib/api/school-contract';
import { homeHandler } from './support/home';
import { OFFICE_ME, PRINCIPAL_ME, TABLET, TEACHER_ME, calls, expectNoSidewaysScroll, mockSchoolApi, open, page1 } from './support/wave-e';

// Home (asms-polaris-ui home.png, screens-web.md §3): today's figures and the decision queue, each
// read only with a key that reads it. Figures from DESIGN-BRIEF.md §5 (Green Valley School).

const expect = baseExpect.configure({ timeout: 15_000 });

test('the principal: today’s figures with the month’s chart, the queue and the activity, each a link', async ({ page }) => {
  await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: homeHandler() });
  await open(page, '/');

  await expect(page.getByRole('heading', { name: 'Home' })).toBeAttached();
  await expect(page.getByRole('link', { name: /Fees collected today\s*Rs 86,500/ })).toHaveAttribute('href', '/reports/collections');
  // 86,500 against 70,000 on 6 Sep: up 24 %.
  await expect(page.getByRole('link', { name: /Fees collected today/ })).toContainText('24%');
  await expect(page.getByRole('link', { name: /Present today\s*29\s*of 62/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Outstanding fees\s*Rs 124,300/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Admissions this month\s*14/ })).toContainText('27%');
  await expect(page.getByRole('link', { name: 'October collected: Rs 138,500' })).toBeVisible();
  await expect(page.getByRole('table', { name: /Fees collected each day of October 2026/ })).toBeAttached();

  // The queue, in one row: two shown, the rest behind "+N more".
  const todos = page.getByRole('navigation', { name: 'Waiting for you' });
  await expect(todos.getByRole('link', { name: '2 fee slips to verify' })).toHaveAttribute('href', '/fees/claims');
  await expect(todos.getByRole('link', { name: '1 register not marked' })).toHaveAttribute('href', '/attendance');
  await expect(todos.getByRole('link', { name: '+4 more' })).toHaveAttribute('href', '/approvals');
  await expect(todos.getByRole('link')).toHaveCount(3);
  await expect(page.getByText('All caught up')).toHaveCount(0);

  await expect(page.getByText(/Rs 8,000\s*received from\s*Rabia Qureshi/)).toBeVisible();
  await expect(page.getByText(/Deposit slip uploaded by Imran Ali for Hamza Ali/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
});

test('the principal’s watch figures, moved here from Approvals: charges voided this week, self-approved expenses', async ({ page }) => {
  const base = homeHandler();
  const { requests } = await mockSchoolApi(page, {
    me: PRINCIPAL_ME,
    handler: (call) => {
      if (call.method === 'GET' && call.path === '/charges') return { status: 200, body: { data: [], page: 1, limit: 1, total: 3 } };
      if (call.method === 'GET' && call.path === '/expenses') return { status: 200, body: { data: [], page: 1, limit: 1, total: 2 } };
      return base(call);
    },
  });
  await open(page, '/');
  await expect(page.getByTestId('home.watch.voided')).toContainText('3');
  await expect(page.getByTestId('home.watch.voided')).toHaveAttribute('href', '/fees/charges');
  await expect(page.getByTestId('home.watch.selfApproved')).toContainText('2');
  const voided = new URL(calls(requests, 'GET', '/charges')[0]!.url()).searchParams;
  expect([voided.get('status'), voided.get('voidedFrom')]).toEqual(['voided', '2026-09-30']);
  const self = new URL(calls(requests, 'GET', '/expenses')[0]!.url()).searchParams;
  // By the decision day and with no status filter: a self-approved expense voided since still counts.
  expect([self.get('selfApproved'), self.get('decidedFrom'), self.get('status')]).toEqual(['true', '2026-10-01', null]);
});

test('nothing waiting: "All caught up"', async ({ page }) => {
  await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: homeHandler({ approvals: {}, registered: true }) });
  await open(page, '/');
  await expect(page.getByText('All caught up')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Waiting for you' })).toHaveCount(0);
});

test('a teacher sees attendance and the registers, never a money figure', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, { me: TEACHER_ME, handler: homeHandler() });
  await open(page, '/');
  await expect(page.getByRole('link', { name: /Present today/ })).toBeVisible();
  await expect(page.getByRole('link', { name: '1 register not marked' })).toBeVisible();
  await expect(page.getByText(/Fees collected|Outstanding|collected:/)).toHaveCount(0);
  for (const path of ['/finance-reports/collections', '/finance-reports/outstanding', '/payments']) {
    expect(calls(requests, 'GET', path)).toHaveLength(0);
  }
});

test('the office: no finance reports, so no money figures; receipts and admissions still show', async ({ page }) => {
  const { requests } = await mockSchoolApi(page, { me: OFFICE_ME, handler: homeHandler() });
  await open(page, '/');
  await expect(page.getByRole('link', { name: /Admissions this month/ })).toBeVisible();
  await expect(page.getByText(/Rs 8,000\s*received from/)).toBeVisible();
  expect(calls(requests, 'GET', '/finance-reports/collections')).toHaveLength(0);
});

test('a family login is sent to its own pages, and Home is not in its sidebar', async ({ page }) => {
  const guardian: MeDto = { ...TEACHER_ME, roles: [], capabilities: [], capabilityScopes: [], assignments: [], staffId: null, capacities: ['guardian'] };
  await mockSchoolApi(page, {
    me: guardian,
    handler: ({ method, path }) => (method === 'GET' && path.startsWith('/me/') ? { status: 200, body: page1([]) } : undefined),
  });
  await open(page, '/');
  await expect(page).toHaveURL(/\/my-children$/);
  await expect(page.getByRole('link', { name: 'Home' })).toHaveCount(0);
});

test('fits a tablet: the page never scrolls sideways', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: homeHandler() });
  await open(page, '/');
  await expect(page.getByRole('link', { name: /Fees collected today/ })).toBeVisible();
  await expectNoSidewaysScroll(page);
});
