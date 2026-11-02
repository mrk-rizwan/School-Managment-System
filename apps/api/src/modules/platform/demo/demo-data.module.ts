import { Module } from '@nestjs/common';
import { CryptoModule } from '../../../common/crypto/crypto.module';
import { AuditLogRepository } from '../../../repositories/audit-log.repository';
import { PlatformAuditRepository } from '../../../repositories/platform/platform-audit.repository';
import { SchoolRepository } from '../../../repositories/platform/school.repository';
import { UserRepository } from '../../../repositories/user.repository';
import { PrincipalLoginModule } from '../principal/principal.module';
import { DemoDataController } from './demo-data.controller';
import { DemoDataService } from './demo-data.service';

/** Development only: /api/v1/platform/demo-data (docs/DEMO-DATA.md). */
@Module({
  imports: [CryptoModule, PrincipalLoginModule],
  controllers: [DemoDataController],
  providers: [DemoDataService, SchoolRepository, UserRepository, PlatformAuditRepository, AuditLogRepository],
})
export class DemoDataModule {}
