import type { ApprovalsDto } from '../../lib/api/school-approvals-contract';
import type { DailySummaryDto, SectionDayDto } from '../../lib/api/school-attendance-contract';
import type { ClaimDto } from '../../lib/api/school-claims-contract';
import type { PaymentDto } from '../../lib/api/school-payments-contract';
import { STAMP, TODAY, page1 } from './wave-e';

// Home's reads for the mocked specs (e2e/home.spec.ts, the fidelity captures). Figures from
// DESIGN-BRIEF.md §5 (Green Valley School), on the specs' fixed day.

const claim: ClaimDto = {
  id: 'c1',
  studentId: 'st1',
  studentName: 'Hamza Ali',
  className: 'Class 6 A',
  guardianId: 'g1',
  guardianName: 'Imran Ali',
  method: 'bank_transfer',
  claimedAmount: 4500,
  paidOn: '2026-10-05',
  reference: null,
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
  createdAt: STAMP,
  possibleDuplicate: false,
  duplicateOfClaimId: null,
};

export const APPROVALS: ApprovalsDto = {
  claims: { count: 2, items: [{ ...claim, mine: false, waitingSince: claim.createdAt }] },
  leave: { count: 1, items: [] },
  expenses: { count: 1, items: [] },
  documents: { count: 3, items: [] },
  results: { count: 1, items: [] },
};

const payment = (id: string, amount: number, payerName: string, students: string[]): PaymentDto => ({
  id,
  academicYearId: 'y1',
  payerGuardianId: 'g2',
  payerName,
  students: students.map((fullName, i) => ({ studentId: `s${i}`, fullName, amount: amount / students.length })),
  method: 'cash',
  amount,
  allocatedAmount: amount,
  unallocatedAmount: 0,
  advanceForStudentId: null,
  receivedOn: TODAY,
  verifiedAt: '2026-10-06T08:05:00.000Z',
  reference: null,
  recordedByUserId: 'u-office',
  recordedByName: 'Bilal Ahmed',
  handoverId: null,
  claimId: null,
  status: 'verified',
  voidedAt: null,
  receipt: {
    id: `r${id}`,
    receiptNo: 31,
    receiptLabel: '31/2026-27',
    academicYearId: 'y1',
    paymentId: id,
    amount,
    lines: [],
    issuedAt: '2026-10-06T08:05:00.000Z',
    issuedByName: 'Bilal Ahmed',
    voidedAt: null,
  },
  reversals: [],
  possibleDuplicate: false,
  duplicateOfPaymentId: null,
});

const register = (sectionId: string, sectionName: string, rosterCount: number, recorded: boolean): SectionDayDto => ({
  sectionId,
  sectionName,
  classId: 'c5',
  className: 'Class 6',
  academicYearId: 'y1',
  date: TODAY,
  mode: 'daily',
  rosterCount,
  registersExpected: 1,
  registersRecorded: recorded ? 1 : 0,
  recorded,
  submittedBy: null,
  submittedByName: null,
  submittedAt: null,
  classTeacherStaffId: null,
  classTeacherName: null,
  coverStaffIds: [],
  coverStaffName: null,
  declaredHolidayAfter: false,
  periods: [],
});

const summary: DailySummaryDto = {
  sectionId: 'sec-a',
  sectionName: 'A',
  classId: 'c5',
  className: 'Class 6',
  date: TODAY,
  mode: 'daily',
  registersExpected: 1,
  registersRecorded: 1,
  rosterCount: 32,
  present: 28,
  absent: 2,
  late: 1,
  onLeave: 1,
  partial: 0,
  unrecorded: 0,
  teachingDay: true,
  computedAt: STAMP,
  stale: false,
};

const collections = (rows: { key: string; amount: number }[]) => ({
  basis: 'received',
  rows: rows.map((r) => ({ ...r, label: r.key, count: 1 })),
  total: rows.reduce((sum, r) => sum + r.amount, 0),
  count: rows.length,
  refunds: { amount: 0, count: 0 },
  refundReversals: { amount: 0, count: 0 },
  net: rows.reduce((sum, r) => sum + r.amount, 0),
  voided: { amount: 0, count: 0 },
  carriedForward: { amount: 0, count: 0 },
  carryForwardReversals: { amount: 0, count: 0 },
});

export function homeHandler({ approvals = APPROVALS, registered = false } = {}) {
  return ({ method, path, url }: { method: string; path: string; url: URL }) => {
    if (method !== 'GET') return undefined;
    if (path === '/me/approvals') return { status: 200, body: approvals };
    if (path === '/finance-reports/collections') {
      const from = url.searchParams.get('receivedFrom');
      return from === '2026-10-01'
        ? { status: 200, body: collections([{ key: '2026-10-01', amount: 52000 }, { key: TODAY, amount: 86500 }]) }
        : { status: 200, body: collections([{ key: '2026-09-01', amount: 61000 }, { key: '2026-09-06', amount: 70000 }]) };
    }
    if (path === '/finance-reports/outstanding') return { status: 200, body: { total: 124300 } };
    if (path === '/students') {
      return { status: 200, body: { data: [], page: 1, limit: 1, total: url.searchParams.get('admittedOnFrom') === '2026-10-01' ? 14 : 11 } };
    }
    if (path === '/attendance-registers') {
      return { status: 200, body: page1([register('sec-a', 'A', 32, true), register('sec-b', 'B', 30, registered)]) };
    }
    if (path === '/attendance-reports/daily-summary') return { status: 200, body: page1([summary]) };
    if (path === '/payments') return { status: 200, body: page1([payment('p1', 8000, 'Rabia Qureshi', ['Zainab Qureshi'])]) };
    return undefined;
  };
}
