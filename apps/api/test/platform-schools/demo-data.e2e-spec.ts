// Development only: "Fill with demo data" (src/modules/platform/demo, docs/DEMO-DATA.md) over the
// real AppModule and database. The fill itself runs over HTTP against API_PORT; here that port
// is closed (1), so the background fill fails at once and only the route's own writes are tested.
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { ENV, loadEnv } from '../../src/config/env';
import { createTestApp } from '../core/app';
import { signedInPlatformAdmin, type TestPlatformSession } from '../support/platform';
import { closeTestDb, createSchool, testDb } from '../support/schools';

type Run = { schoolId: string; state: string; step: string; error: string | null };

describe('platform demo data (development only)', () => {
  let off: NestExpressApplication;
  let on: NestExpressApplication;
  let admin: TestPlatformSession;
  const origin = new URL(process.env.APP_URL ?? 'http://localhost:3460').origin;

  beforeAll(async () => {
    // Off whatever the developer's .env says (as in CI and production, where it is unset).
    off = await createTestApp({
      overrides: [{ provide: ENV, useValue: Object.freeze({ ...loadEnv(), DEMO_DATA_ENABLED: false }) }],
    });
    on = await createTestApp({
      overrides: [{ provide: ENV, useValue: Object.freeze({ ...loadEnv(), DEMO_DATA_ENABLED: true, API_PORT: 1 }) }],
    });
    admin = await signedInPlatformAdmin();
  });

  afterAll(async () => {
    await off.close();
    await on.close();
    await closeTestDb();
  });

  const status = (app: NestExpressApplication) =>
    request(app.getHttpServer()).get('/api/v1/platform/demo-data').set('Cookie', admin.cookie);
  const start = (app: NestExpressApplication, schoolId: bigint) =>
    request(app.getHttpServer())
      .post(`/api/v1/platform/schools/${schoolId}/demo-data`)
      .set('Cookie', admin.cookie)
      .set('Origin', origin)
      .send({});
  const runOf = async (schoolId: bigint): Promise<Run | undefined> =>
    ((await status(on)).body as { runs: Run[] }).runs.find((r) => r.schoolId === schoolId.toString());

  it('is off by default: the status says so and starting answers 404', async () => {
    const school = await createSchool();
    expect((await status(off).expect(200)).body).toEqual({ enabled: false, runs: [] });
    await start(off, school.id).expect(404);
    expect(await testDb().user.count({ where: { schoolId: school.id } })).toBe(0);
  });

  it('needs a platform session', async () => {
    await request(on.getHttpServer()).get('/api/v1/platform/demo-data').expect(401);
  });

  it('issues the demo principal with a chosen password, audits the start and reports the run', async () => {
    const school = await createSchool();
    const res = await start(on, school.id).expect(201);
    expect(res.body).toMatchObject({ schoolId: school.id.toString(), state: 'running' });

    const users = await testDb().user.findMany({ where: { schoolId: school.id } });
    expect(users).toHaveLength(1);
    // Rule 24: the demo principal must be able to issue the staff and parent logins.
    expect(users[0]!.passwordIsDefault).toBe(false);
    const actions = (
      await testDb().platformAuditLog.findMany({ where: { schoolId: school.id }, orderBy: { id: 'asc' } })
    ).map((row) => row.action);
    expect(actions).toEqual(expect.arrayContaining(['school.principal_login_issued', 'school.demo_data_started']));

    // Nothing listens on port 1: the fill stops at its first call, naming the step, never a value.
    let run = await runOf(school.id);
    for (let i = 0; i < 50 && run?.state === 'running'; i++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      run = await runOf(school.id);
    }
    expect(run).toMatchObject({ state: 'failed', step: 'Starting' });
    expect(run!.error).not.toMatch(/[0-9]{13}/);

    // A second start finds the demo principal: demo data goes only into a school without one.
    const again = await start(on, school.id).expect(409);
    expect((again.body as { error: { code: string } }).error.code).toBe('ACTIVE_PRINCIPAL_EXISTS');
  });

  it('refuses a school that already has a principal', async () => {
    const school = await createSchool();
    await start(on, school.id).expect(201);
    const res = await start(on, school.id).expect(409);
    expect((res.body as { error: { code: string } }).error.code).toMatch(/^(ACTIVE_PRINCIPAL_EXISTS|DEMO_DATA_RUNNING)$/);
  });

  it('answers 404 for a school that does not exist', async () => {
    await start(on, 999_999_999n).expect(404);
  });
});
