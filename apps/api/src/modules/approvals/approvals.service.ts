import { Injectable } from '@nestjs/common';
import { Capability } from '@asms/shared';
import type { SchoolSessionContext } from '../../common/auth/school-session';
import type { Page } from '../../common/pagination';
import { isPrincipal } from '../access/money-gates';
import { PermissionsService } from '../access/permissions.service';
import { ListMarkCorrectionsQueryDto } from '../assessments/mark-corrections.dto';
import { MarkCorrectionsService } from '../assessments/mark-corrections.service';
import { ListDocumentQueueQueryDto } from '../documents/verification.dto';
import { DocumentVerificationService } from '../documents/verification.service';
import { ListExpensesQueryDto } from '../expenses/expenses.dto';
import { ExpensesService } from '../expenses/expenses.service';
import { ListConcessionsQueryDto } from '../fees/charges.dto';
import { ConcessionsService } from '../fees/concessions.service';
import { ListLeaveRequestsQueryDto } from '../leave/leave.dto';
import { LeaveRequestsService } from '../leave/leave-requests.service';
import { CashHandoversService } from '../payments/cash-handovers.service';
import { ListClaimsQueryDto } from '../payments/claims.dto';
import { ClaimsService } from '../payments/claims.service';
import { ListHandoversQueryDto } from '../payments/payments.dto';
import { ResultSheetsService } from '../results/result-sheets.service';
import { ListResultSheetsQueryDto } from '../results/results.dto';
import { ListDisputesQueryDto } from '../staff-attendance/attendance-disputes.dto';
import { AttendanceDisputesService } from '../staff-attendance/attendance-disputes.service';
import type { ApprovalFlagsDto, ApprovalKind, ApprovalsDto, ApprovalsQueryDto } from './approvals.dto';

/** A section: the queue's page with its total, each row with `mine` and `waitingSince`. */
const section = <T>(page: Page<T>, flags: (row: T) => ApprovalFlagsDto) => ({
  count: page.total,
  items: page.data.map((row) => ({ ...row, ...flags(row) })),
});

/** The queue's own query DTO with the queue's pending filter, oldest first, at the asked page. */
function pageOf<Q extends { page: number; limit: number }>(Dto: new () => Q, filter: Partial<Q>, query: ApprovalsQueryDto): Q {
  return Object.assign(new Dto(), filter, { page: query.page, limit: query.limit });
}

/**
 * GET /me/approvals (R227): the decision queues the caller may act on, each read through the
 * queue's own list method, so its rows, row scope and separation-of-duties behaviour are exactly
 * the queue's (an own-family claim stays listed, as in the queue, flagged `mine`, and is refused
 * on decision). No new query: `count` is the list's own total; each section is asked oldest
 * first. A section is present only when the caller holds its key (and `kind`, when given, names
 * it); the reads run one after another (no Promise.all on one connection).
 */
@Injectable()
export class ApprovalsService {
  constructor(
    private readonly permissions: PermissionsService,
    private readonly claims: ClaimsService,
    private readonly handovers: CashHandoversService,
    private readonly expenses: ExpensesService,
    private readonly concessions: ConcessionsService,
    private readonly leave: LeaveRequestsService,
    private readonly resultSheets: ResultSheetsService,
    private readonly corrections: MarkCorrectionsService,
    private readonly documents: DocumentVerificationService,
    private readonly disputes: AttendanceDisputesService,
  ) {}

  async forCaller(session: SchoolSessionContext, query: ApprovalsQueryDto): Promise<ApprovalsDto> {
    const wants = (kind: ApprovalKind, capability: Capability) =>
      (query.kind === undefined || query.kind === kind) && this.permissions.holds(session.access, capability);
    const me = session.access.userId.toString();
    const myStaffId = session.access.staffId?.toString() ?? null;
    const dto: ApprovalsDto = {};
    if (wants('claims', Capability.PAYMENT_VERIFY)) {
      // The queue's defaults: pending, with the slip (R243), oldest first.
      const page = await this.claims.list(pageOf(ListClaimsQueryDto, { sort: 'createdAt' }, query));
      const own = await this.claims.ownFamilyClaimIds(session, page.data);
      dto.claims = section(page, (c) => ({ mine: own.has(c.id), waitingSince: c.createdAt }));
    }
    if (wants('handovers', Capability.COLLECTION_HANDOVER_CONFIRM)) {
      const page = await this.handovers.list(pageOf(ListHandoversQueryDto, { status: 'open', sort: 'openedAt' }, query));
      // Neither the collector nor the one who opened it on their behalf confirms it.
      dto.handovers = section(page, (h) => ({
        mine: h.collector.userId === me || h.openedByUserId === me,
        waitingSince: h.openedAt,
      }));
    }
    if (wants('expenses', Capability.EXPENSE_APPROVE)) {
      const page = await this.expenses.list(
        pageOf(ListExpensesQueryDto, { status: 'pending_approval', sort: 'recordedAt' }, query),
      );
      dto.expenses = section(page, (e) => ({ mine: e.recordedByUserId === me, waitingSince: e.recordedAt }));
    }
    // R183: a principal decides a concession; concession.grant alone does not.
    if (wants('concessions', Capability.CONCESSION_GRANT) && isPrincipal(session)) {
      const page = await this.concessions.list(
        pageOf(ListConcessionsQueryDto, { status: 'requested', sort: 'requestedAt' }, query),
      );
      dto.concessions = section(page, (c) => ({ mine: c.requestedByUserId === me, waitingSince: c.requestedAt }));
    }
    if (wants('leave', Capability.STAFF_LEAVE_APPROVE)) {
      const page = await this.leave.list(pageOf(ListLeaveRequestsQueryDto, { status: 'pending', sort: 'requestedAt' }, query));
      dto.leave = section(page, (l) => ({ mine: l.staffId === myStaffId, waitingSince: l.requestedAt }));
    }
    if (wants('results', Capability.RESULT_APPROVE)) {
      // R278: exactly GET /result-sheets?status=submitted for the holder, oldest submission first.
      const page = await this.resultSheets.list(
        session,
        pageOf(ListResultSheetsQueryDto, { status: 'submitted', sort: 'submittedAt' }, query),
      );
      dto.results = section(page, (r) => ({ mine: r.submittedByMe, waitingSince: r.submittedAt ?? r.updatedAt }));
    }
    if (wants('corrections', Capability.RESULT_APPROVE)) {
      // Slice 32 (R280): exactly GET /mark-corrections?status=pending, in the caller's read scope.
      const page = await this.corrections.list(
        session,
        pageOf(ListMarkCorrectionsQueryDto, { status: 'pending', sort: 'requestedAt' }, query),
      );
      dto.corrections = section(page, (c) => ({ mine: c.requestedByMe, waitingSince: c.requestedAt }));
    }
    if (wants('documents', Capability.DOCUMENT_VERIFY)) {
      // Phase 5 slice 40: exactly GET /documents (its defaults: uploaded, oldest first).
      const page = await this.documents.queue(session, pageOf(ListDocumentQueueQueryDto, { sort: 'createdAt' }, query));
      dto.documents = section(page, (d) => ({ mine: d.ownUpload, waitingSince: d.createdAt }));
    }
    if (wants('disputes', Capability.ATTENDANCE_STAFF_MANAGE)) {
      // Phase 5 slice 44 (R347): exactly GET /staff-attendance-disputes?status=pending.
      const page = await this.disputes.list(pageOf(ListDisputesQueryDto, { status: 'pending', sort: 'createdAt' }, query));
      dto.disputes = section(page, (d) => ({ mine: d.staffId === myStaffId, waitingSince: d.createdAt }));
    }
    return dto;
  }
}
