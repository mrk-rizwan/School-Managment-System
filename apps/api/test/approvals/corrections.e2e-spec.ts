// The Approvals inbox's mark corrections (G1; slice 32, R280, R281): GET /me/approvals carries
// `corrections` for result.approve holders, exactly GET /mark-corrections?status=pending oldest
// first, each item `mine` when the caller asked for it; a teacher without the key has no section;
// another school's corrections never appear. The real AppModule and database.
import { Capability } from '@asms/shared';
import type { MarkCorrectionDto } from '../../src/modules/assessments/mark-corrections.dto';
import { grant } from '../assessments/support';
import { StaffHarness, type Caller } from '../staff/support';
import { closeTestDb } from '../support/schools';
import { isoDay } from '../support/students';
import { api, entryKey, markMidTerm, openSheet, postKeyed, resultRoom, sheetVerb, type ResultRoom } from '../results/support';

interface Item {
  id: string;
  mine: boolean;
  waitingSince: string;
}
interface Approvals {
  corrections?: { count: number; items: Item[] };
}
interface Page<T> {
  data: T[];
  total: number;
}

describe('the Approvals inbox: mark corrections (e2e)', () => {
  const h = new StaffHarness();

  beforeAll(async () => {
    await h.start();
  });

  afterAll(async () => {
    await h.app.close();
    await closeTestDb();
  });

  const inbox = async (who: Caller, query = ''): Promise<Approvals> => {
    const res = await h.get(api(`/me/approvals${query}`), who.cookie);
    expect(res.status).toBe(200);
    return res.body as Approvals;
  };

  /** A published Mid-term in 6-A, then a pending correction of Ali's Maths exam by his teacher. */
  async function pendingCorrection(): Promise<{ r: ResultRoom; correction: MarkCorrectionDto }> {
    const r = await resultRoom(h);
    await markMidTerm(h, r, isoDay(-5));
    const { body: sheet } = await openSheet(h, r.classTeacher, r.sixA.id, r.midTermId);
    expect((await sheetVerb(h, sheet.id, 'submit', r.classTeacher)).status).toBe(200);
    expect((await sheetVerb(h, sheet.id, 'approve', r.principal)).status).toBe(200);
    const mark = await h.db.mark.findFirstOrThrow({
      where: { schoolId: r.school.id, assessmentId: r.exams.mathsA, enrolmentId: r.enrolment2, status: 'live' },
    });
    const asked = await postKeyed(h, api(`/marks/${mark.id}/correct`), { obtained: 95, reason: 'Paper re-totalled' }, r.mathsTeacher.cookie, entryKey());
    expect(asked.status).toBe(201);
    return { r, correction: asked.body as MarkCorrectionDto };
  }

  it('R280: the principal sees the pending correction, as the queue lists it, not theirs', async () => {
    const { r, correction } = await pendingCorrection();
    const mine = await inbox(r.principal);
    const queue = (await h.get(api('/mark-corrections?status=pending&limit=10&sort=requestedAt'), r.principal.cookie)).body as Page<MarkCorrectionDto>;
    expect(mine.corrections?.count).toBe(queue.total);
    expect(mine.corrections?.items.map((i) => [i.id, i.mine, i.waitingSince])).toEqual([
      [correction.id, false, new Date(correction.requestedAt).toISOString()],
    ]);
    // kind narrows the answer to the section.
    expect(Object.keys(await inbox(r.principal, '?kind=corrections'))).toEqual(['corrections']);
  });

  it('R281: a teacher without result.approve has no section; granted it, their own request is `mine`', async () => {
    const { r, correction } = await pendingCorrection();
    expect(await inbox(r.mathsTeacher)).not.toHaveProperty('corrections');
    expect(await inbox(r.mathsTeacher, '?kind=corrections')).toEqual({});
    await grant(h, r, r.mathsTeacher, Capability.RESULT_APPROVE);
    const theirs = await inbox(r.mathsTeacher, '?kind=corrections');
    expect(theirs.corrections?.items.map((i) => [i.id, i.mine])).toEqual([[correction.id, true]]);
  });

  it('R62: another school\'s corrections never appear', async () => {
    const one = await pendingCorrection();
    const two = await pendingCorrection();
    expect((await inbox(one.r.principal)).corrections?.items.map((i) => i.id)).toEqual([one.correction.id]);
    expect((await inbox(two.r.principal, '?kind=corrections&limit=50')).corrections?.items.map((i) => i.id)).toEqual([
      two.correction.id,
    ]);
  });
});
