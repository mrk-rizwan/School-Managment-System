import { Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentPlatformSession, type PlatformSessionContext } from '../../../common/auth/platform-session';
import { PlatformSession } from '../../../common/auth/route-access';
import { ApiIdParam, IdParam } from '../../../common/ids';
import { ApiErrors } from '../../../common/openapi';
import { NoQueryDto } from '../../../common/validation';
import { DemoDataStatusDto, DemoRunDto } from './demo-data.dto';
import { DemoDataService } from './demo-data.service';

/** Development only: "Fill with demo data" (docs/DEMO-DATA.md). 404 unless DEMO_DATA_ENABLED. */
@ApiTags('platform: demo data')
@Controller('platform')
export class DemoDataController {
  constructor(private readonly demo: DemoDataService) {}

  @Get('demo-data')
  @PlatformSession('full')
  @ApiOkResponse({ type: DemoDataStatusDto })
  @ApiErrors(401, 403, 429)
  status(@Query() _query: NoQueryDto): DemoDataStatusDto {
    return this.demo.status();
  }

  @Post('schools/:id/demo-data')
  @HttpCode(201)
  @PlatformSession('full')
  @ApiIdParam()
  @ApiCreatedResponse({ type: DemoRunDto })
  @ApiErrors(401, 403, 404, 409, 422, 429)
  start(
    @IdParam() id: bigint,
    @Query() _query: NoQueryDto,
    @CurrentPlatformSession() session: PlatformSessionContext,
  ): Promise<DemoRunDto> {
    return this.demo.start(session.userId, id);
  }
}
