import { Inject, Injectable, Logger } from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import { ErrorCode, todayInSchool } from '@asms/shared';
import { PasswordHasher } from '../../../common/crypto/password';
import { ApiException, notFound } from '../../../common/errors/api-exception';
import { ENV, mobileMinAppVersion, type Env } from '../../../config/env';
import { AuditLogRepository } from '../../../repositories/audit-log.repository';
import { PlatformAuditRepository } from '../../../repositories/platform/platform-audit.repository';
import { SchoolRepository } from '../../../repositories/platform/school.repository';
import { UserRepository } from '../../../repositories/user.repository';
import { fromPlatformSchool } from '../../../tenancy/school-id.mint';
import { PrincipalLoginService } from '../principal/principal.service';
import { apiClient, ApiCallError } from './api-client';
import { DEMO_LOGINS, seedDemoSchool } from './demo-seeder';
import type { DemoDataStatusDto, DemoRunDto } from './demo-data.dto';

/**
 * Development only (DEMO_DATA_ENABLED, refused by env.ts in production, against a remote database
 * and while a real sender is configured). Issues the demo principal through the platform's own
 * principal-login operation (exception 1), then fills the school in the background through the
 * API's HTTP routes as that principal (demo-seeder.ts). Progress lives in memory: a restart
 * forgets it, and a half-filled demo school is simply made again under another code.
 */
/** How recently the school must have been created. */
const NEW_SCHOOL_MS = 30 * 60_000;

@Injectable()
export class DemoDataService {
  private readonly logger = new Logger('DemoData');
  private readonly runs = new Map<string, DemoRunDto>();

  constructor(
    @Inject(ENV) private readonly env: Env,
    private readonly principals: PrincipalLoginService,
    private readonly schools: SchoolRepository,
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly platformAudit: PlatformAuditRepository,
    private readonly audit: AuditLogRepository,
  ) {}

  status(): DemoDataStatusDto {
    return { enabled: this.env.DEMO_DATA_ENABLED, runs: [...this.runs.values()] };
  }

  async start(platformUserId: bigint, schoolRowId: bigint): Promise<DemoRunDto> {
    if (!this.env.DEMO_DATA_ENABLED) throw notFound();
    const key = schoolRowId.toString();
    if (this.runs.get(key)?.state === 'running') {
      throw new ApiException(409, ErrorCode.DEMO_DATA_RUNNING, 'Demo data is already being added to this school.');
    }
    const school = await this.schools.findById(schoolRowId);
    if (!school) throw notFound();
    // Only a school created moments ago: never a real school whose principal has left.
    if (Date.now() - school.createdAt.getTime() > NEW_SCHOOL_MS) {
      throw new ApiException(
        409,
        ErrorCode.DEMO_DATA_NEW_SCHOOL_ONLY,
        'Demo data goes only into a school created in the last 30 minutes.',
      );
    }

    const { cnic, fullName } = DEMO_LOGINS.principal;
    let issued: { userId: string };
    try {
      issued = await this.principals.issue(platformUserId, schoolRowId, { fullName, cnic, phone: '+923000000999' });
    } catch (error) {
      if (error instanceof ApiException && error.code === ErrorCode.ACTIVE_PRINCIPAL_EXISTS) {
        throw new ApiException(
          409,
          ErrorCode.ACTIVE_PRINCIPAL_EXISTS,
          'Demo data goes only into a new school that has no principal yet.',
        );
      }
      throw error;
    }
    // Rule 24 leaves a principal on the default password unable to issue logins, and the filler
    // issues the staff and parent logins. The digits stay the password, recorded as chosen; this
    // also switches the school's SMS off for good (see prepareSchool).
    await this.prepareSchool(platformUserId, schoolRowId, BigInt(issued.userId), await this.hasher.hash(cnic));

    const run: DemoRunDto = {
      schoolId: key,
      state: 'running',
      step: 'Starting',
      waitingForWorker: false,
      error: null,
      startedAt: new Date().toISOString(),
      finishedAt: null,
    };
    this.runs.set(key, run);
    void this.fill(run, school.shortCode);
    return run;
  }

  /**
   * Under the school row lock, before any demo row exists:
   * - SMS cap 0, kept by the billing run (smsCapOverridden), so the made-up families are never
   *   texted even if a real SMS key is configured later or the database is copied elsewhere;
   * - the demo principal's password flag set to chosen. Its password is the published digits and
   *   it has no email, which the change-password route would refuse (rule 12): development only,
   *   recorded in both logs.
   */
  @Transactional()
  private async prepareSchool(
    platformUserId: bigint,
    schoolRowId: bigint,
    userId: bigint,
    passwordHash: string,
  ): Promise<void> {
    const school = await this.schools.lockForPrincipalIssue(schoolRowId);
    if (!school) throw notFound();
    const schoolId = fromPlatformSchool(school);
    await this.schools.update(schoolRowId, { smsMonthlyCap: 0, smsCapOverridden: true });
    await this.users.setChosenPassword(schoolId, userId, passwordHash, new Date());
    await this.audit.record(schoolId, {
      actorUserId: null,
      actorPlatformUserId: platformUserId,
      action: 'user.password_marked_chosen',
      subjectType: 'user',
      subjectId: userId,
      reason: 'Demo data (development only): the password stays the published demo digits',
    });
    await this.platformAudit.record({
      actorPlatformUserId: platformUserId,
      schoolId,
      action: 'school.demo_data_started',
      subjectType: 'school',
      subjectId: schoolRowId,
      metadata: { smsMonthlyCap: 0 },
    });
  }

  private async fill(run: DemoRunDto, schoolCode: string): Promise<void> {
    const api = apiClient(`http://127.0.0.1:${this.env.API_PORT}`, mobileMinAppVersion(this.env));
    try {
      await seedDemoSchool(api, {
        schoolCode,
        today: todayInSchool(),
        progress: (step) => {
          run.step = step;
          run.waitingForWorker = false;
        },
        waitingForWorker: () => {
          run.waitingForWorker = true;
        },
      });
      run.state = 'done';
    } catch (error) {
      run.state = 'failed';
      // The route and error code only (ApiCallError carries no values).
      run.error = error instanceof ApiCallError || error instanceof Error ? error.message : 'failed';
      this.logger.error({ schoolId: run.schoolId, step: run.step, error: run.error }, 'demo data failed');
    } finally {
      run.waitingForWorker = false;
      run.finishedAt = new Date().toISOString();
    }
  }
}
