import { expect as baseExpect, test, type Page } from '@playwright/test';
import type { MeDto } from '../lib/api/school-contract';
import type { ApprovalsDto } from '../lib/api/school-approvals-contract';
import type { ClaimDto } from '../lib/api/school-claims-contract';
import type { ExpenseDto } from '../lib/api/school-expenses-contract';
import type { LeaveRequestDto } from '../lib/api/school-leave-contract';
import type { HandoverDto, PaymentDto } from '../lib/api/school-payments-contract';
import type { AttendanceDisputeDto } from '../lib/api/school-staff-attendance-contract';
import {
  OFFICE_ME,
  PRINCIPAL_ME,
  STAMP,
  TABLET,
  TEACHER_ME,
  TODAY,
  calls,
  expectNoSidewaysScroll,
  mockSchoolApi,
  open,
} from './support/wave-e';

// The Approvals inbox (mockups/approvals.html, approved 2026-11-02) against a mocked API: one tab
// per kind the user may decide, with counts; All is oldest first across kinds; a row opens a sheet
// with the queue page's own decision, and after a decision the sheet moves to the next request; a
// request of one's own shows why and no decision; no bulk approve; the tiles moved to Home.

const expect = baseExpect.configure({ timeout: 15_000 });

const at = (day: string, hour = 5) => `2026-${day}T${String(hour).padStart(2, '0')}:00:00.000Z`;

const claim: ClaimDto & { mine: boolean; waitingSince: string } = {
  id: 'c1',
  studentId: 'st1',
  studentName: 'Hamza Tariq',
  className: 'Class 5',
  guardianId: 'g1',
  guardianName: 'Tariq Mehmood',
  method: 'jazzcash',
  claimedAmount: 4000,
  paidOn: '2026-10-02',
  reference: 'JC-1',
  note: null,
  hasImage: true,
  imageMime: 'image/png',
  status: 'pending',
  decidedByUserId: null,
  decidedByName: null,
  decidedAt: null,
  decisionReason: null,
  verifiedAmount: null,
  verifiedPaidOn: null,
  paymentId: null,
  receiptId: null,
  reopenedAt: null,
  createdAt: at('10-02'),
  possibleDuplicate: true,
  duplicateOfClaimId: 'c0',
  mine: false,
  waitingSince: at('10-02'),
};

const handover: HandoverDto & { mine: boolean; waitingSince: string } = {
  id: 'h1',
  collector: { userId: 'u-office', staffId: 'st-o', name: 'Bilal Office' },
  openedByUserId: 'u-office',
  openedByName: 'Bilal Office',
  onBehalf: false,
  expectedAmount: 5000,
  paymentCount: 2,
  openedAt: at('10-05'),
  note: null,
  status: 'open',
  confirmedByUserId: null,
  confirmedByName: null,
  confirmedAt: null,
  countedAmount: null,
  shortfallAmount: null,
  surplusAmount: null,
  confirmNote: null,
  shortfallResolution: null,
  shortfallResolvedAt: null,
  shortfallResolutionReason: null,
  shortfallExpenseId: null,
  shortfallReversalId: null,
  mine: false,
  waitingSince: at('10-05'),
};

const expense: ExpenseDto & { mine: boolean; waitingSince: string } = {
  id: 'e2',
  expenseNo: 2,
  category: 'repairs',
  amount: 9000,
  eventId: null,
  spentOn: TODAY,
  description: 'Generator repair',
  payee: null,
  method: 'cash',
  reference: null,
  hasReceipt: false,
  receiptMime: null,
  status: 'pending_approval',
  selfApproved: false,
  recordedByUserId: OFFICE_ME.id,
  recordedByName: OFFICE_ME.fullName,
  recordedAt: at('09-30'),
  decidedByUserId: null,
  decidedAt: null,
  decisionReason: null,
  voidedAt: null,
  voidReason: null,
  updatedAt: STAMP,
  mine: false,
  waitingSince: at('09-30'),
};

const leave: LeaveRequestDto & { mine: boolean; waitingSince: string } = {
  id: 'lr-1',
  staffId: 'st-t',
  staffName: 'Ayesha Malik',
  leaveType: { id: 'lt-c', name: 'Casual leave', code: 'casual', paid: true },
  startsOn: '2026-10-12',
  endsOn: '2026-10-14',
  endedEarlyOn: null,
  workingDays: 3,
  reason: 'Family wedding',
  status: 'pending',
  requestedByUserId: 'u-teacher',
  requestedAt: at('10-04'),
  onBehalf: false,
  decidedByUserId: null,
  decidedByName: null,
  decidedAt: null,
  decisionReason: null,
  selfApproved: false,
  coverAssignmentId: null,
  coverEndedOn: null,
  sectionsNeedingCover: [{ sectionId: 'sec-a', classId: 'c5', name: 'Class 5 A' }],
  periodsNeedingCover: [],
  cancelledAt: null,
  cancelReason: null,
  mine: false,
  waitingSince: at('10-04'),
};

/** The principal's own attendance: listed, flagged, never decided by them. */
const ownDispute: AttendanceDisputeDto & { mine: boolean; waitingSince: string } = {
  id: 'd1',
  attendanceId: 'sm-d1',
  staffId: PRINCIPAL_ME.staffId ?? 'st-p',
  staffName: PRINCIPAL_ME.fullName,
  date: '2026-10-05',
  markStatus: 'late',
  markSource: 'device',
  requestedStatus: 'present',
  reason: 'The device was offline until 08:20',
  status: 'pending',
  createdAt: at('10-01'),
  decidedByName: null,
  decidedAt: null,
  decisionReason: null,
  withdrawnAt: null,
  mine: true,
  waitingSince: at('10-01'),
};

const ALL = (): ApprovalsDto => ({
  claims: { count: 1, items: [claim] },
  handovers: { count: 1, items: [handover] },
  expenses: { count: 1, items: [expense] },
  concessions: { count: 0, items: [] },
  leave: { count: 1, items: [leave] },
  disputes: { count: 1, items: [ownDispute] },
});

/** GET /me/approvals as the API answers it: `kind` narrows to one section. */
function inbox(state: () => ApprovalsDto) {
  return ({ method, path, url }: { method: string; path: string; url: URL }) => {
    if (method !== 'GET' || path !== '/me/approvals') return undefined;
    const kind = url.searchParams.get('kind') as keyof ApprovalsDto | null;
    const body = state();
    return { status: 200, body: kind ? (body[kind] ? { [kind]: body[kind] } : {}) : body };
  };
}

const rowKeys = async (page: Page) =>
  page.locator('[data-testid^="approvals.row."]').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-testid')));

const CLERK_ME: MeDto = { ...OFFICE_ME, capabilities: [...OFFICE_ME.capabilities, 'payment.verify'] };

test.describe('Approvals', () => {
  test('the principal: a tab per kind with its count, All oldest first across kinds, no tiles', async ({ page }) => {
    const { requests } = await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: inbox(ALL) });
    await open(page, '/approvals');

    await expect(page.getByTestId('approvals.tab.all.count')).toHaveText('5');
    await expect(page.getByTestId('approvals.tab.claims.count')).toHaveText('1');
    await expect(page.getByTestId('approvals.tab.disputes.count')).toHaveText('1');
    // An empty kind keeps its tab without a count; a kind the user may not decide has none.
    await expect(page.getByTestId('approvals.tab.concessions')).toBeVisible();
    await expect(page.getByTestId('approvals.tab.concessions.count')).toHaveCount(0);
    await expect(page.getByTestId('approvals.tab.documents')).toHaveCount(0);

    expect(await rowKeys(page)).toEqual([
      'approvals.row.expenses.e2',
      'approvals.row.disputes.d1',
      'approvals.row.claims.c1',
      'approvals.row.leave.lr-1',
      'approvals.row.handovers.h1',
    ]);
    const slip = page.getByTestId('approvals.row.claims.c1');
    await expect(slip).toContainText('Hamza Tariq · Class 5');
    await expect(slip).toContainText('Possible duplicate');
    await expect(slip).toContainText('Deposit slip');
    await expect(slip).toContainText('Rs 4,000');
    await expect(page.getByTestId('approvals.row.disputes.d1')).toContainText('Your own');
    await expect(page.getByTestId('approvals.row.leave.lr-1')).toContainText('Needs cover');
    // The All tab reads each kind's oldest fifty, once.
    expect(new URL(calls(requests, 'GET', '/me/approvals')[0]!.url()).searchParams.get('limit')).toBe('50');
    // No checkboxes (no bulk approve) and no dashboard tiles here.
    await expect(page.getByRole('checkbox')).toHaveCount(0);
    await expect(page.locator('[data-testid^="approvals.tile"]')).toHaveCount(0);

    // A kind's tab pages on the server.
    await page.getByTestId('approvals.tab.claims').click();
    await expect(page.getByTestId('approvals.row.claims.c1')).toBeVisible();
    await expect(page.getByTestId('approvals.row.leave.lr-1')).toHaveCount(0);
    const asked = new URL(calls(requests, 'GET', '/me/approvals').at(-1)!.url()).searchParams;
    expect([asked.get('kind'), asked.get('page'), asked.get('limit')]).toEqual(['claims', '1', '25']);
  });

  test('a row opens its sheet, evidence first; verifying a slip moves to the next request', async ({ page }) => {
    let state = ALL();
    const payment = { id: 'p1', amount: 4000, receipt: { id: 'r1', receiptLabel: '18/2026-27' } } as unknown as PaymentDto;
    const { requests } = await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: (call) => {
        if (call.method === 'POST' && call.path === '/payment-claims/c1/verify') {
          state = { ...state, claims: { count: 0, items: [] } };
          return { status: 200, body: { ...claim, status: 'verified', payment } };
        }
        if (call.method === 'GET' && call.path === '/guardians/g1/dues') return { status: 200, body: { guardianId: 'g1', children: [] } };
        return inbox(() => state)(call);
      },
    });
    await open(page, '/approvals');
    await page.getByTestId('approvals.row.claims.c1').click();

    const sheet = page.getByTestId('approvals.sheet');
    await expect(sheet).toContainText('Deposit slip · 3 of 5 waiting');
    await expect(sheet).toContainText('Hamza Tariq · Class 5 · Rs 4,000');
    await expect(sheet).toContainText('Another slip has the same method, reference and date.');
    await expect(sheet.getByRole('button', { name: 'Show slip' })).toBeVisible();
    await expect(sheet.getByText('Family dues')).toBeVisible();

    await sheet.getByTestId('claims.verify').click();
    await expect(page.getByText('Verified: receipt 18/2026-27 for Rs 4,000.')).toBeVisible();
    expect(calls(requests, 'POST', '/payment-claims/c1/verify')).toHaveLength(1);
    // The decided slip left the inbox; the sheet shows the request now in its place.
    await expect(sheet).toContainText('Staff leave · 3 of 4 waiting');
    await expect(sheet).toContainText('Ayesha Malik · Casual leave');
    await expect(page.getByTestId('approvals.row.claims.c1')).toHaveCount(0);

    // J and K step through the requests; the arrows too.
    await page.keyboard.press('k');
    await expect(sheet).toContainText('Attendance dispute · 2 of 4 waiting');
    await sheet.getByRole('button', { name: 'Next request (J)' }).click();
    await expect(sheet).toContainText('Staff leave · 3 of 4 waiting');
  });

  test('reject inside the sheet: the reason step with its rules, then the expense leaves', async ({ page }) => {
    let state = ALL();
    const { requests } = await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: (call) => {
        if (call.method === 'POST' && call.path === '/expenses/e2/reject') {
          state = { ...state, expenses: { count: 0, items: [] } };
          return { status: 200, body: { ...expense, status: 'rejected' } };
        }
        return inbox(() => state)(call);
      },
    });
    await open(page, '/approvals');
    await page.getByTestId('approvals.row.expenses.e2').click();
    const sheet = page.getByTestId('approvals.sheet');
    await expect(sheet).toContainText('Generator repair');
    await sheet.getByTestId('approvals.reject').click();

    // The reason step opens in the sheet (no second dialog), Approve gives way to it.
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await expect(sheet.getByTestId('approvals.approve')).toHaveCount(0);
    const confirm = sheet.getByRole('button', { name: 'Reject', exact: true });
    await sheet.getByLabel('Reason').fill('No');
    await expect(sheet.getByText('At least 3 characters (2 so far).')).toBeVisible();
    await expect(confirm).toBeDisabled();
    await sheet.getByLabel('Reason').fill('No quote attached');
    await confirm.click();
    await expect(page.getByText('Expense 2 rejected.')).toBeVisible();
    expect(calls(requests, 'POST', '/expenses/e2/reject')[0]?.postDataJSON()).toEqual({ reason: 'No quote attached', expectedUpdatedAt: STAMP });
    await expect(sheet).toContainText('Attendance dispute · 1 of 4 waiting');
  });

  test('mine: one\'s own request shows why, no decision, and Withdraw where it exists', async ({ page }) => {
    const { requests } = await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: (call) =>
        call.method === 'POST' && call.path === '/me/staff/attendance-disputes/d1/withdraw'
          ? { status: 200, body: { ...ownDispute, status: 'withdrawn' } }
          : inbox(ALL)(call),
    });
    await open(page, '/approvals');
    await page.getByTestId('approvals.row.disputes.d1').click();
    const sheet = page.getByTestId('approvals.sheet');
    await expect(sheet.getByTestId('approvals.mine')).toContainText('This is your own attendance');
    await expect(sheet.getByTestId('approvals.approve')).toHaveCount(0);
    await expect(sheet.getByTestId('approvals.reject')).toHaveCount(0);
    await expect(sheet).toContainText('A colleague decides this.');
    await sheet.getByRole('button', { name: 'Withdraw dispute' }).click();
    await expect(page.getByText('Dispute withdrawn.')).toBeVisible();
    expect(calls(requests, 'POST', '/me/staff/attendance-disputes/d1/withdraw')).toHaveLength(1);
  });

  test('a clerk with payment.verify only has the deposit slips tab', async ({ page }) => {
    await mockSchoolApi(page, { me: CLERK_ME, handler: inbox(() => ({ claims: { count: 1, items: [claim] } })) });
    await open(page, '/approvals');
    await expect(page.getByRole('link', { name: 'Approvals' })).toBeVisible();
    await expect(page.getByTestId('approvals.tab.claims.count')).toHaveText('1');
    await expect(page.locator('[data-testid^="approvals.tab."]:not([data-testid$=".count"])')).toHaveCount(2);
  });

  test('a teacher has no Approvals entry; the page says there is nothing to approve', async ({ page }) => {
    await mockSchoolApi(page, { me: TEACHER_ME, handler: inbox(() => ({})) });
    await open(page, '/approvals');
    await expect(page.getByText('Nothing for you to approve')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Approvals' })).toHaveCount(0);
  });

  test('all caught up, and no sideways scroll at tablet width', async ({ page }) => {
    await page.setViewportSize(TABLET);
    await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: inbox(() => ({ claims: { count: 0, items: [] }, leave: { count: 0, items: [] } })),
    });
    await open(page, '/approvals');
    await expect(page.getByText('All caught up')).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
});
