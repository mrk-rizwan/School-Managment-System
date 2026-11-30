import {
  ApiError,
  ATTENDANCE_STATUS_LABELS,
  ErrorCode,
  formatDateTime,
  formatDay,
  formatRupees,
  PAYMENT_METHOD_LABELS,
} from '@asms/shared';
import { api, isNetworkError, unwrap } from '../api/client';
import type {
  ApprovalsDto,
  AttendanceDisputeDto,
  ClaimDto,
  ExpenseDto,
  HandoverDto,
  LeaveRequestDto,
  QueuedDocumentDto,
  ResultSheetDto,
} from '../api/contracts';

// The Approvals tab (phase-3-financial.md slice 27, R226, R227): GET /me/approvals holds only the
// sections whose key the user has, each its queue's first ten rows and total. Every decision is
// online-only: it goes straight to the server, never the outbox, and nothing is cached on the
// phone. A decision someone took elsewhere comes back 409: the server's sentence is shown and
// the list is read again.

export const fetchApprovals = (): Promise<ApprovalsDto> => unwrap(api.GET('/api/v1/me/approvals'));

export type Failure = {
  message: string;
  /** The row moved on the server (409): close the sheet and read the list again. */
  stale: boolean;
};

/** What to tell the user when a decision fails. */
export function decisionFailure(error: unknown): Failure {
  if (isNetworkError(error)) return { message: 'No connection. Nothing was sent; try again when connected.', stale: false };
  if (!(error instanceof ApiError)) return { message: 'This could not be sent. Try again.', stale: false };
  if (error.status === 409) return { message: error.message, stale: true };
  if (error.status === 404) return { message: 'This is no longer in the queue.', stale: true };
  return { message: error.fieldErrors[0]?.message ?? error.message, stale: false };
}

/** The claim's payment would find nothing owed: the verifier may keep it as the child's advance. */
export const isNothingDue = (error: unknown): boolean =>
  error instanceof ApiError && error.code === ErrorCode.PAYMENT_NOTHING_DUE;

export const claimTitle = (c: ClaimDto): string => `${c.studentName} · ${formatRupees(c.claimedAmount)}`;
export const claimLine = (c: ClaimDto): string =>
  `${PAYMENT_METHOD_LABELS[c.method]}, paid ${formatDay(c.paidOn)}, from ${c.guardianName}`;
export const methodWord = (method: ClaimDto['method']): string => PAYMENT_METHOD_LABELS[method];

export const handoverTitle = (h: HandoverDto): string => `${h.collector.name} · ${formatRupees(h.expectedAmount)}`;
export const handoverLine = (h: HandoverDto): string =>
  `${h.paymentCount} ${h.paymentCount === 1 ? 'payment' : 'payments'}, handed over ${formatDateTime(h.openedAt)}`;

export const expenseTitle = (e: ExpenseDto): string => `No. ${e.expenseNo} · ${formatRupees(e.amount)}`;
export const expenseLine = (e: ExpenseDto): string => `${e.description} · ${e.recordedByName}, ${formatDay(e.spentOn)}`;

export function leavePeriod(l: Pick<LeaveRequestDto, 'startsOn' | 'endsOn'>): string {
  return l.startsOn === l.endsOn ? formatDay(l.startsOn) : `${formatDay(l.startsOn)} to ${formatDay(l.endsOn)}`;
}
export const leaveTitle = (l: LeaveRequestDto): string => `${l.staffName} · ${l.leaveType.name}`;
export const leaveLine = (l: LeaveRequestDto): string =>
  `${leavePeriod(l)} · ${l.workingDays} working ${l.workingDays === 1 ? 'day' : 'days'}${
    l.sectionsNeedingCover.length > 0 ? ' · needs cover' : ''
  }`;

/** Counted cash: digits only, at most 8 (the server bounds amounts by MAX_RUPEES). */
export const digitsOnly = (raw: string): string => raw.replace(/\D/g, '').slice(0, 8);

/** "Handover confirmed." or the shortfall or surplus the count found. */
export function confirmedMessage(expected: number, counted: number): string {
  if (counted < expected) return `Handover confirmed, ${formatRupees(expected - counted)} short. The principals are told.`;
  if (counted > expected) return `Handover confirmed, ${formatRupees(counted - expected)} over.`;
  return 'Handover confirmed.';
}

/** A waiting result sheet (slice 31): who submitted it and when. */
export const resultLine = (r: ResultSheetDto): string =>
  `${r.submittedByName ? `Submitted by ${r.submittedByName}` : 'Waiting'}${r.submittedAt ? `, ${formatDateTime(r.submittedAt)}` : ''}`;

// Phase 5 slice 40 (contracts/slice-40.md §5): a document awaiting a check.
const DOCUMENT_WORDS: Record<QueuedDocumentDto['type'], string> = {
  b_form: 'B-Form',
  photo: 'Photo',
  previous_school_leaving: 'Previous school leaving certificate',
  guardian_cnic: 'Guardian CNIC',
  other: 'Other document',
};
export const documentWord = (type: QueuedDocumentDto['type']): string => DOCUMENT_WORDS[type];
export const documentTitle = (d: QueuedDocumentDto): string => `${d.student.fullName} · ${DOCUMENT_WORDS[d.type]}`;
export const documentLine = (d: QueuedDocumentDto): string =>
  [d.student.className && d.student.sectionName ? `${d.student.className} ${d.student.sectionName}` : null, `uploaded by ${d.uploadedByName ?? 'staff'}, ${formatDateTime(d.createdAt)}`]
    .filter((part): part is string => part !== null)
    .join(' · ');

// Phase 5 slice 44 (contracts/slice-44.md §2.6, R347): a staff attendance dispute.
export const disputeTitle = (d: AttendanceDisputeDto): string => `${d.staffName} · ${formatDay(d.date)}`;
export const disputeChange = (d: Pick<AttendanceDisputeDto, 'markStatus' | 'requestedStatus'>): string =>
  `${ATTENDANCE_STATUS_LABELS[d.markStatus]} → ${ATTENDANCE_STATUS_LABELS[d.requestedStatus]}`;
export const disputeLine = (d: AttendanceDisputeDto): string =>
  `${disputeChange(d)}${d.markSource === 'device' ? ' · marked by the device' : ''}`;

/** The queues in the Approvals tab's order, with their titles (the tab and Home's To do card). */
export const APPROVAL_QUEUES = [
  { key: 'claims', title: 'Deposit slips' },
  { key: 'handovers', title: 'Cash handovers' },
  { key: 'expenses', title: 'Expenses' },
  { key: 'results', title: 'Result sheets' },
  { key: 'documents', title: 'Documents' },
  { key: 'disputes', title: 'Attendance disputes' },
  { key: 'leave', title: 'Staff leave' },
] as const satisfies readonly { key: keyof ApprovalsDto; title: string }[];

export type ApprovalQueue = (typeof APPROVAL_QUEUES)[number]['key'];
