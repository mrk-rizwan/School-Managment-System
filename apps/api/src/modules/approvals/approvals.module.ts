import { Module } from '@nestjs/common';
import { SchoolContext } from '../../common/school-context';
import { AssessmentsModule } from '../assessments/assessments.module';
import { DocumentsModule } from '../documents/documents.module';
import { ExpensesModule } from '../expenses/expenses.module';
import { FeesModule } from '../fees/fees.module';
import { LeaveModule } from '../leave/leave.module';
import { MeReadsThrottleGuard } from '../me/me-throttles';
import { PaymentsModule } from '../payments/payments.module';
import { ResultsModule } from '../results/results.module';
import { StaffAttendanceModule } from '../staff-attendance/staff-attendance.module';
import { ApprovalsController } from './approvals.controller';
import { ApprovalsService } from './approvals.service';

/**
 * GET /me/approvals (phase-3-financial.md slice 27; Phase 4 slice 31): the decision queues in one read, through
 * the owning modules' services. PermissionsService comes from the global AccessModule.
 */
@Module({
  imports: [
    PaymentsModule,
    ExpensesModule,
    FeesModule,
    LeaveModule,
    ResultsModule,
    AssessmentsModule,
    DocumentsModule,
    StaffAttendanceModule,
  ],
  controllers: [ApprovalsController],
  providers: [ApprovalsService, SchoolContext, MeReadsThrottleGuard],
})
export class ApprovalsModule {}
