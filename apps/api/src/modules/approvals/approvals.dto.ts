import { ApiProperty, ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { MarkCorrectionDto } from '../assessments/mark-corrections.dto';
import { QueuedDocumentDto } from '../documents/verification.dto';
import { ExpenseDto } from '../expenses/expenses.dto';
import { ConcessionDto } from '../fees/charges.dto';
import { LeaveRequestDto } from '../leave/leave.dto';
import { ClaimDto } from '../payments/claims.dto';
import { HandoverDto } from '../payments/payments.dto';
import { ResultSheetDto } from '../results/results.dto';
import { AttendanceDisputeDto } from '../staff-attendance/attendance-disputes.dto';
import { MAX_PAGE_SIZE, PageQueryDto } from '../../common/pagination';

// phase-3-financial.md slice 27 (R227); contracts/slice-27.md. Each section is a page of the
// existing queue (oldest first) with its total, so `count` is what that queue's own endpoint
// reports. Since the G1 Approvals inbox: concessions and mark corrections, a uniform `mine` and
// `waitingSince` on every item, and `kind`, `page` and `limit`.

/** The sections, in the inbox's tab order. */
export const APPROVAL_KINDS = [
  'claims',
  'handovers',
  'expenses',
  'concessions',
  'leave',
  'results',
  'corrections',
  'documents',
  'disputes',
] as const;
export type ApprovalKind = (typeof APPROVAL_KINDS)[number];

/** The first page of each section when no `limit` is given (slice 27). */
export const APPROVALS_PAGE_SIZE = 10;

/**
 * GET /me/approvals: without `kind`, every section the caller holds, each its `page` of `limit`
 * rows; with `kind`, that section only (or `{}` when the caller does not hold its key).
 */
export class ApprovalsQueryDto extends PageQueryDto {
  @ApiPropertyOptional({ enum: APPROVAL_KINDS, enumName: 'ApprovalKind', description: 'One section only' })
  @IsOptional()
  @IsIn(APPROVAL_KINDS)
  kind?: ApprovalKind;

  // The parent's validation (1-50, 422 out of range) applies; only the default differs.
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: MAX_PAGE_SIZE, default: APPROVALS_PAGE_SIZE })
  override limit: number = APPROVALS_PAGE_SIZE;
}

/** What every inbox item carries beyond its queue's own row. */
export class ApprovalFlagsDto {
  /**
   * The caller made this request, uploaded it, or it is about them (their own leave, attendance,
   * handover, expense, or a deposit slip of their own family): separation of duties keeps them
   * from deciding it here.
   */
  @ApiProperty({ description: 'The caller made it, uploaded it, or it is about them' })
  mine: boolean;

  /** When it began waiting: each section's sort key, oldest first. */
  @ApiProperty({ type: String, format: 'date-time' })
  waitingSince: Date;
}

export class ApprovalClaimDto extends IntersectionType(ClaimDto, ApprovalFlagsDto) {}
export class ApprovalHandoverDto extends IntersectionType(HandoverDto, ApprovalFlagsDto) {}
export class ApprovalExpenseDto extends IntersectionType(ExpenseDto, ApprovalFlagsDto) {}
export class ApprovalConcessionDto extends IntersectionType(ConcessionDto, ApprovalFlagsDto) {}
export class ApprovalLeaveRequestDto extends IntersectionType(LeaveRequestDto, ApprovalFlagsDto) {}
export class ApprovalResultSheetDto extends IntersectionType(ResultSheetDto, ApprovalFlagsDto) {}
export class ApprovalCorrectionDto extends IntersectionType(MarkCorrectionDto, ApprovalFlagsDto) {}
export class ApprovalDocumentDto extends IntersectionType(QueuedDocumentDto, ApprovalFlagsDto) {}
export class ApprovalDisputeDto extends IntersectionType(AttendanceDisputeDto, ApprovalFlagsDto) {}

const COUNT = { type: Number, minimum: 0, description: "The queue's total: what its own list endpoint reports" } as const;
const ITEMS = { isArray: true, maxItems: MAX_PAGE_SIZE } as const;

export class ApprovalClaimsDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalClaimDto, ...ITEMS }) items: ApprovalClaimDto[];
}

export class ApprovalHandoversDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalHandoverDto, ...ITEMS }) items: ApprovalHandoverDto[];
}

export class ApprovalExpensesDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalExpenseDto, ...ITEMS }) items: ApprovalExpenseDto[];
}

export class ApprovalConcessionsDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalConcessionDto, ...ITEMS }) items: ApprovalConcessionDto[];
}

export class ApprovalLeaveDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalLeaveRequestDto, ...ITEMS }) items: ApprovalLeaveRequestDto[];
}

export class ApprovalResultsDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalResultSheetDto, ...ITEMS }) items: ApprovalResultSheetDto[];
}

export class ApprovalCorrectionsDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalCorrectionDto, ...ITEMS }) items: ApprovalCorrectionDto[];
}

export class ApprovalDocumentsDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalDocumentDto, ...ITEMS }) items: ApprovalDocumentDto[];
}

export class ApprovalDisputesDto {
  @ApiProperty(COUNT) count: number;
  @ApiProperty({ type: () => ApprovalDisputeDto, ...ITEMS }) items: ApprovalDisputeDto[];
}

/** Only the sections whose key the caller holds; none at all is `{}`. Every section is oldest first. */
export class ApprovalsDto {
  /** `payment.verify`: pending deposit claims with their slip (GET /payment-claims). */
  @ApiPropertyOptional({ type: () => ApprovalClaimsDto }) claims?: ApprovalClaimsDto;
  /** `collection.handover.confirm`: open handovers (GET /cash-handovers?status=open). */
  @ApiPropertyOptional({ type: () => ApprovalHandoversDto }) handovers?: ApprovalHandoversDto;
  /** `expense.approve`: expenses waiting for approval (GET /expenses?status=pending_approval). */
  @ApiPropertyOptional({ type: () => ApprovalExpensesDto }) expenses?: ApprovalExpensesDto;
  /**
   * `concession.grant` held by a principal (who alone decides, R183): requested concessions
   * (GET /concessions?status=requested).
   */
  @ApiPropertyOptional({ type: () => ApprovalConcessionsDto }) concessions?: ApprovalConcessionsDto;
  /** `staff.leave.approve`: pending leave requests (GET /leave-requests?status=pending). */
  @ApiPropertyOptional({ type: () => ApprovalLeaveDto }) leave?: ApprovalLeaveDto;
  /**
   * `result.approve` (Phase 4 slice 31, R278): result sheets waiting for a decision
   * (GET /result-sheets?status=submitted), with their own-child and cover flags.
   */
  @ApiPropertyOptional({ type: () => ApprovalResultsDto }) results?: ApprovalResultsDto;
  /**
   * `result.approve` (slice 32, R280): pending mark corrections in the caller's read scope
   * (GET /mark-corrections?status=pending).
   */
  @ApiPropertyOptional({ type: () => ApprovalCorrectionsDto }) corrections?: ApprovalCorrectionsDto;
  /** `document.verify` (Phase 5 slice 40): documents awaiting a decision (GET /documents). */
  @ApiPropertyOptional({ type: () => ApprovalDocumentsDto }) documents?: ApprovalDocumentsDto;
  /**
   * `attendance.staff.manage` (Phase 5 slice 44, R347): pending staff attendance disputes
   * (GET /staff-attendance-disputes?status=pending). The caller's own is listed (as in the queue),
   * `mine`, and refused on decision.
   */
  @ApiPropertyOptional({ type: () => ApprovalDisputesDto }) disputes?: ApprovalDisputesDto;
}
