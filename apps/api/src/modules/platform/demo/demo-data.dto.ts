import { ApiProperty } from '@nestjs/swagger';

const RUN_STATES = ['running', 'done', 'failed'] as const;

/** One school's demo fill (development only). */
export class DemoRunDto {
  @ApiProperty({ type: String })
  schoolId: string;

  @ApiProperty({ enum: RUN_STATES, enumName: 'DemoRunState' })
  state: (typeof RUN_STATES)[number];

  @ApiProperty({ description: 'What it is doing, in words: "Admitting students (12 of 60)"' })
  step: string;

  @ApiProperty({ description: 'The monthly charges are waiting for the worker process' })
  waitingForWorker: boolean;

  @ApiProperty({ type: String, nullable: true, description: 'The refused route and error code' })
  error: string | null;

  @ApiProperty({ format: 'date-time' })
  startedAt: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  finishedAt: string | null;
}

export class DemoDataStatusDto {
  @ApiProperty({ description: 'DEMO_DATA_ENABLED: false everywhere but a developer machine' })
  enabled: boolean;

  @ApiProperty({ type: DemoRunDto, isArray: true, description: 'Since the API last started' })
  runs: DemoRunDto[];
}
