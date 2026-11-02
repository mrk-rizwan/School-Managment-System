import { Module } from '@nestjs/common';
import { IdempotencyKeyGuard, IdempotentRequests } from '../../common/idempotency';
import { SchoolContext } from '../../common/school-context';
import { MessagingModule } from '../../messaging/messaging.module';
import { ResultsModule } from '../results/results.module';
import { AcademicTermRepository } from '../../repositories/academic-term.repository';
import { AcademicYearRepository } from '../../repositories/academic-year.repository';
import { AssessmentRepository } from '../../repositories/assessment.repository';
import { AuditLogRepository } from '../../repositories/audit-log.repository';
import { ClassSubjectRepository } from '../../repositories/class-subject.repository';
import { ClassRepository } from '../../repositories/class.repository';
import { IdempotencyKeyRepository } from '../../repositories/idempotency-key.repository';
import { MarkRepository } from '../../repositories/mark.repository';
import { ResultSettingsRepository } from '../../repositories/result-settings.repository';
import { SchoolSettingsRepository } from '../../repositories/school-settings.repository';
import { SectionRepository } from '../../repositories/section.repository';
import { AssessmentsController, MarksWritesThrottleGuard } from './assessments.controller';
import { AssessmentsService } from './assessments.service';
import { MarkCorrectionsController } from './mark-corrections.controller';
import { MarkCorrectionsService } from './mark-corrections.service';
import { MarksService } from './marks.service';

/**
 * Assessments and marks (phase-4-academic.md slice 30, contracts/slice-30.md): class tests, the
 * term's exams, the marks grid with per-row outcomes, excusals. The only module that imports the
 * assessment and mark repositories (lint, §5.1); it reads the slice-29 set-up repositories.
 */
@Module({
  // ResultsModule (slice 32): the correction cascade and the revised card (ResultRevisionService,
  // ResultCardsService); the results repositories stay that module's.
  imports: [MessagingModule, ResultsModule],
  controllers: [AssessmentsController, MarkCorrectionsController],
  providers: [
    SchoolContext,
    IdempotencyKeyGuard,
    IdempotentRequests,
    MarksWritesThrottleGuard,
    AssessmentsService,
    MarksService,
    MarkCorrectionsService,
    AssessmentRepository,
    MarkRepository,
    AcademicTermRepository,
    AcademicYearRepository,
    ClassSubjectRepository,
    ClassRepository,
    SectionRepository,
    ResultSettingsRepository,
    SchoolSettingsRepository,
    IdempotencyKeyRepository,
    AuditLogRepository,
  ],
  // Slice 43: the past-results import writes its exams and marks through importExamMarks.
  // The Approvals inbox reads pending mark corrections through MarkCorrectionsService.
  exports: [AssessmentsService, MarkCorrectionsService],
})
export class AssessmentsModule {}
