import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { addDays, type ApiCall, yearFor } from './api-client';

// The demo school (docs/DEMO-DATA.md): a year with two terms, five classes of two sections, six
// subjects, a principal, an office clerk and ten teachers with logins, sixty students with their
// families (some siblings, three parents with logins), two weeks of registers, tests with marks,
// expenses, monthly tuition charges since April and the payments against them.
//
// Every row is written through the API's own routes as the demo principal would write them, so
// the guards, validation, services and audit rows are the real ones. Made-up people only: the
// identity numbers below are published in this repository and the phones are a fixed fake range.

/** The demo logins. Each password is the same 13 digits (rule 12). */
export const DEMO_LOGINS = {
  principal: { cnic: '3520200000001', fullName: 'Demo Principal' },
  office: { cnic: '3520200000002', fullName: 'Nadia Office' },
  /** Teacher n (1-10) is 35202000000 + (10 + n). */
  teacherCnic: (n: number) => `352020000${String(10 + n).padStart(4, '0')}`,
  /** Parent n (1-3) is 35202000001 + n. */
  parentCnic: (n: number) => `352020000${String(100 + n).padStart(4, '0')}`,
} as const;

export const FIRST_NAMES = [
  'Ali', 'Sara', 'Bilal', 'Hina', 'Usman', 'Ayesha', 'Hamza', 'Zainab', 'Omar', 'Fatima',
  'Ahmed', 'Maryam', 'Hassan', 'Amna', 'Saad', 'Iqra', 'Faisal', 'Noor', 'Danish', 'Sana',
  'Imran', 'Rabia', 'Kashif', 'Mahnoor', 'Junaid', 'Laiba', 'Tariq', 'Mehwish', 'Waqas', 'Areeba',
  'Adeel', 'Kiran', 'Shahid', 'Nimra', 'Zubair',
];
export const FAMILY_NAMES = ['Raza', 'Khan', 'Ahmed', 'Iqbal', 'Tariq', 'Malik', 'Shah', 'Butt', 'Qureshi', 'Siddiqui'];

const CLASS_COUNT = 5;
const SECTIONS = ['A', 'B'] as const;
const STUDENTS_PER_SECTION = 6;
const SUBJECTS = ['English', 'Urdu', 'Mathematics', 'Science', 'Islamiat', 'Computer'];
const TEACHERS = [
  'Ayesha Malik', 'Imran Qureshi', 'Sadia Butt', 'Kamran Shah', 'Rabia Iqbal',
  'Naveed Ahmed', 'Farah Siddiqui', 'Asif Raza', 'Hira Khan', 'Shoaib Tariq',
];
/** Monthly tuition of Class n. */
const tuitionFor = (classNo: number) => 1500 + classNo * 250;
const REGISTER_DAYS = 10;

const pageOf = <S extends z.ZodType>(item: S) => z.object({ data: z.array(item) });
const idReply = z.object({ id: z.string() });
type Student = { id: string; enrolmentId: string; sectionId: string; classNo: number; guardianId: string; ability: number };

/** A seeded generator, so a re-run of the same school looks the same. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Made-up numbers in one fake range, never a real family's. */
const phone = (n: number) => `+92300000${String(1000 + n).padStart(4, '0')}`;

const monthsBetween = (from: string, to: string): string[] => {
  const months: string[] = [];
  let y = Number(from.slice(0, 4));
  let m = Number(from.slice(5, 7));
  const end = to.slice(0, 7);
  for (;;) {
    const period = `${y}-${String(m).padStart(2, '0')}`;
    if (period > end) return months;
    months.push(period);
    [y, m] = m === 12 ? [y + 1, 1] : [y, m + 1];
  }
};

/** Letters only: a run of 13 digits would be refused as an identity number. */
const entryKey = () => randomUUID().replace(/-/g, '').replace(/[0-9]/g, (d) => 'ghijklmnop'.charAt(Number(d)));

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

export type DemoSeedOptions = {
  schoolCode: string;
  /** Today in the school's time zone (YYYY-MM-DD). */
  today: string;
  progress: (step: string) => void;
  /** Called while the monthly charge runs wait for the worker. */
  waitingForWorker: () => void;
  /** How long to wait for the worker before giving up on fees (default 20 minutes). */
  chargeWaitMs?: number;
};

/** Fills the school. Throws ApiCallError on the first refusal, with the route and code. */
export async function seedDemoSchool(api: ApiCall, options: DemoSeedOptions): Promise<void> {
  const { today, progress } = options;
  const rnd = random(20261028);
  const login = async (cnic: string) =>
    (
      await api('POST', '/auth/login', {
        body: { schoolCode: options.schoolCode, username: cnic, password: cnic, channel: 'bearer' },
        reply: z.object({ bearerToken: z.string() }),
      })
    ).bearerToken;
  const token = await login(DEMO_LOGINS.principal.cnic);
  const as = { token };
  const once = (idempotent: boolean) => (idempotent ? { idempotencyKey: randomUUID() } : {});
  const post = (path: string, body: unknown, idempotent = false) => api('POST', path, { ...as, body, ...once(idempotent), reply: z.unknown() });
  /** A POST that creates a row: its id. */
  const create = async (path: string, body: unknown, idempotent = false) =>
    (await api('POST', path, { ...as, body, ...once(idempotent), reply: idReply })).id;
  const get = <S extends z.ZodType>(path: string, reply: S) => api('GET', path, { ...as, reply });

  try {
    // --- The year, its terms and the school's off days ---------------------------------------
    progress('Academic year and terms');
    // No message type may use SMS in a demo school (the platform also set its SMS cap to 0).
    await api('PATCH', '/school/settings', { ...as, body: { smsAllowedTypes: [] }, reply: z.unknown() });
    const settings = await get('/school/settings', z.object({ weeklyOffDays: z.array(z.number()) }));
    const offDays = new Set(settings.weeklyOffDays);
    const wanted = yearFor(today);
    const year = await api('POST', '/academic-years', {
      ...as,
      body: wanted,
      reply: z.object({ id: z.string(), startsOn: z.string(), endsOn: z.string() }),
    });
    await post(`/academic-years/${year.id}/activate`, {});
    // Activating the year creates the school's default terms (rule 26): Mid-term and Annual.

    // --- Subjects, classes, sections ----------------------------------------------------------
    progress('Classes, sections and subjects');
    const subjects: string[] = [];
    for (const name of SUBJECTS) subjects.push(await create('/subjects', { name }));
    const classSubject = z.object({ id: z.string(), subjectId: z.string() });
    type ClassSubject = z.infer<typeof classSubject>;
    const classes: { id: string; sections: string[]; classSubjects: ClassSubject[] }[] = [];
    for (let n = 1; n <= CLASS_COUNT; n += 1) {
      const classId = await create('/classes', {
        academicYearId: year.id,
        name: `Class ${n}`,
        attendanceMode: 'daily',
        sortOrder: n,
      });
      const sections: string[] = [];
      for (const name of SECTIONS) sections.push(await create(`/classes/${classId}/sections`, { name, capacity: 35 }));
      // Class 1 and 2 do not take Computer.
      const taken = n <= 2 ? subjects.slice(0, 5) : subjects;
      await api('PATCH', `/classes/${classId}`, {
        ...as,
        reply: z.unknown(),
        body: { subjects: taken.map((subjectId, i) => ({ subjectId, sortOrder: i + 1, examMaxMarks: 100 })) },
      });
      const classSubjects = await get(`/classes/${classId}/subjects?limit=50`, pageOf(classSubject));
      classes.push({ id: classId, sections, classSubjects: classSubjects.data });
    }
    for (let n = 1; n <= CLASS_COUNT; n += 1) {
      const next = n < CLASS_COUNT ? { nextClassId: classes[n]!.id } : { isFinal: true };
      await api('PATCH', `/classes/${classes[n - 1]!.id}`, { ...as, body: next, reply: z.unknown() });
    }

    // --- Staff, their logins and the teachers' assignments --------------------------------------
    progress('Staff and their logins');
    const staffIds: string[] = [];
    const hire = async (fullName: string, cnic: string, designation: string, n: number, systemRole: string) => {
      const staffId = await create('/staff', { fullName, cnic, phone: phone(900 + n), designation, joinedOn: year.startsOn });
      await post(`/staff/${staffId}/issue-login`, { systemRole });
      staffIds.push(staffId);
      return staffId;
    };
    await hire(DEMO_LOGINS.office.fullName, DEMO_LOGINS.office.cnic, 'Office assistant', 0, 'office_staff');
    const teachers: string[] = [];
    for (let t = 1; t <= TEACHERS.length; t += 1) {
      teachers.push(await hire(TEACHERS[t - 1]!, DEMO_LOGINS.teacherCnic(t), 'Teacher', t, 'teacher'));
    }
    // Teacher t is class teacher of one section, and teaches one subject in the other section.
    for (let c = 0; c < CLASS_COUNT; c += 1) {
      const klass = classes[c]!;
      for (let s = 0; s < SECTIONS.length; s += 1) {
        const teacher = teachers[c * SECTIONS.length + s]!;
        await post(`/staff/${teacher}/teacher-assignments`, { classId: klass.id, role: 'class_teacher', sectionId: klass.sections[s] });
        const subject = klass.classSubjects[(c + s) % klass.classSubjects.length]!;
        await post(`/staff/${teacher}/teacher-assignments`, {
          classId: klass.id,
          role: 'subject_teacher',
          sectionId: klass.sections[1 - s],
          subjectId: subject.subjectId,
        });
      }
    }

    // --- Students and their families --------------------------------------------------------------
    const students: Student[] = [];
    let n = 0;
    let parentLogins = 0;
    const thisYear = Number(today.slice(0, 4));
    for (let c = 0; c < CLASS_COUNT; c += 1) {
      for (let s = 0; s < SECTIONS.length; s += 1) {
        progress(`Admitting students (${students.length} of ${CLASS_COUNT * SECTIONS.length * STUDENTS_PER_SECTION})`);
        for (let roll = 1; roll <= STUDENTS_PER_SECTION; roll += 1, n += 1) {
          const family = FAMILY_NAMES[n % FAMILY_NAMES.length]!;
          // Every seventh child is the younger sibling of a child already admitted: same family.
          const sibling = n % 7 === 6 && students.length > 0 ? students[students.length - 5] : undefined;
          const withLogin = sibling === undefined && parentLogins < 3 && roll === 1 && s === 0;
          const capability = (['whatsapp', 'smartphone_data', 'keypad'] as const)[n % 3]!;
          const guardian = sibling
            ? { guardianId: sibling.guardianId }
            : {
                newGuardian: {
                  fullName: `${FIRST_NAMES[(n + 11) % FIRST_NAMES.length]} ${family}`,
                  phone: phone(n),
                  contactCapability: withLogin ? 'smartphone_data' : capability,
                  ...(withLogin ? { cnic: DEMO_LOGINS.parentCnic(parentLogins + 1) } : {}),
                },
              };
          const admitted = await api('POST', '/admissions', {
            ...as,
            ...once(true),
            reply: z.object({
              student: idReply,
              enrolment: idReply,
              guardianLinks: z.array(z.object({ guardianId: z.string() })).min(1),
            }),
            body: {
              student: {
                fullName: `${FIRST_NAMES[n % FIRST_NAMES.length]} ${family}`,
                dateOfBirth: `${thisYear - 6 - c}-${String((n % 12) + 1).padStart(2, '0')}-${String((n % 27) + 1).padStart(2, '0')}`,
                gender: n % 2 === 0 ? 'male' : 'female',
                admittedOn: year.startsOn,
              },
              guardians: [
                {
                  relationship: n % 4 === 3 ? 'mother' : 'father',
                  isPrimaryContact: true,
                  isFeePayer: true,
                  canLogin: withLogin,
                  ...guardian,
                },
              ],
              enrolment: { classId: classes[c]!.id, sectionId: classes[c]!.sections[s], rollNo: roll },
            },
          });
          const guardianId = admitted.guardianLinks[0]!.guardianId;
          if (withLogin) {
            await post(`/guardians/${guardianId}/issue-login`, {});
            parentLogins += 1;
          }
          students.push({
            id: admitted.student.id,
            enrolmentId: admitted.enrolment.id,
            sectionId: classes[c]!.sections[s]!,
            classNo: c + 1,
            guardianId,
            ability: 0.45 + rnd() * 0.53,
          });
        }
      }
    }

    // --- Two weeks of registers, students and staff (today is left for you to mark) -------------
    const days: string[] = [];
    for (let back = 1; days.length < REGISTER_DAYS && back < 40; back += 1) {
      const day = addDays(today, -back);
      if (day < year.startsOn) break;
      if (!offDays.has(weekday(day))) days.unshift(day);
    }
    for (const [i, date] of days.entries()) {
      progress(`Attendance registers (day ${i + 1} of ${days.length})`);
      for (const klass of classes) {
        for (const sectionId of klass.sections) {
          const marks = students
            .filter((st) => st.sectionId === sectionId)
            .map((st) => {
              const r = rnd();
              if (r < 0.06) return { enrolmentId: st.enrolmentId, status: 'absent' };
              if (r < 0.1) return { enrolmentId: st.enrolmentId, status: 'late', arrivedAt: '08:20' };
              if (r < 0.12) return { enrolmentId: st.enrolmentId, status: 'on_leave', note: 'Family wedding' };
              return { enrolmentId: st.enrolmentId, status: 'present' };
            });
          await post(`/sections/${sectionId}/submit-register`, { date, period: 1, marks });
        }
      }
      await post('/staff-attendance/submit', {
        date,
        marks: staffIds.map((staffId) => ({ staffId, status: rnd() < 0.05 ? 'absent' : 'present' })),
      });
    }

    // --- A test per subject with marks --------------------------------------------------------------
    let heldOn = addDays(today, -21);
    while (offDays.has(weekday(heldOn))) heldOn = addDays(heldOn, -1);
    if (heldOn >= year.startsOn) {
      for (const [c, klass] of classes.entries()) {
        progress(`Tests and marks (Class ${c + 1} of ${CLASS_COUNT})`);
        for (const sectionId of klass.sections) {
          for (const classSubject of klass.classSubjects) {
            const testId = await create('/assessments', {
              classSubjectId: classSubject.id,
              sectionId,
              name: 'Monthly test',
              testType: 'monthly',
              heldOn,
              maxMarks: 25,
            }, true);
            const entries = students
              .filter((st) => st.sectionId === sectionId)
              .map((st) => {
                const absent = rnd() < 0.03;
                const score = Math.min(1, Math.max(0, st.ability + (rnd() - 0.5) * 0.2));
                return {
                  enrolmentId: st.enrolmentId,
                  basedOnMarkId: null,
                  clientEntryKey: entryKey(),
                  ...(absent ? { absent: true, obtained: null } : { obtained: Math.round(score * 25) }),
                };
              });
            await post(`/assessments/${testId}/submit-marks`, { entries });
          }
        }
      }
    }

    // --- Expenses ---------------------------------------------------------------------------------------
    progress('Expenses');
    const expenses = [
      { category: 'electricity', description: 'Electricity bill', amount: 4800, back: 25, payee: 'LESCO' },
      { category: 'stationery', description: 'Chalk, markers and registers', amount: 1650, back: 18 },
      { category: 'cleaning', description: 'Cleaning supplies', amount: 900, back: 12 },
      { category: 'internet', description: 'Internet, monthly', amount: 2500, back: 8, payee: 'PTCL' },
      { category: 'repairs', description: 'Classroom fan repair', amount: 1200, back: 4 },
      // Above the approval threshold: waits in the principal's approvals.
      { category: 'building', description: 'Paint for the front gate', amount: 12500, back: 2 },
    ];
    for (const e of expenses) {
      await post(
        '/expenses',
        {
          category: e.category,
          description: e.description,
          amount: e.amount,
          method: 'cash',
          spentOn: addDays(today, -e.back),
          ...(e.payee ? { payee: e.payee } : {}),
        },
        true,
      );
    }

    // --- Tuition: a structure per class, the monthly charges, the payments ------------------------
    progress('Fee structures');
    const heads = await get(
      '/fee-heads?limit=50',
      pageOf(z.object({ id: z.string(), category: z.string(), status: z.string() })),
    );
    const tuition = heads.data.find((h) => h.category === 'tuition' && h.status !== 'archived');
    if (tuition === undefined) throw new Error('The school has no tuition fee head');
    for (const [c, klass] of classes.entries()) {
      await post('/fee-structures', {
        academicYearId: year.id,
        classId: klass.id,
        feeHeadId: tuition.id,
        amount: tuitionFor(c + 1),
        effectiveFrom: year.startsOn.slice(0, 7),
      }, true);
    }
    const months = monthsBetween(year.startsOn, today);
    progress('Monthly charges');
    for (const period of months) await post('/charges/generate-month', { academicYearId: year.id, period });
    // The charge runs are the worker's job: wait for them all.
    const deadline = Date.now() + (options.chargeWaitMs ?? 20 * 60_000);
    for (let told = false; ; ) {
      const runs = await get(
        `/charges/generation-runs?academicYearId=${year.id}&limit=50`,
        pageOf(z.object({ status: z.string() })),
      );
      const open = runs.data.filter((r) => r.status === 'queued' || r.status === 'running');
      if (open.length === 0) break;
      if (Date.now() > deadline) throw new Error('The worker did not create the fee charges in time');
      if (!told) {
        options.waitingForWorker();
        told = true;
      }
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    // Most families pay each month around the 8th; some are behind by the latest month or two.
    progress('Fee payments');
    for (const st of students) {
      const r = rnd();
      const unpaid = r < 0.6 ? 0 : r < 0.85 ? 1 : 2 + Math.floor(rnd() * 2);
      const paid = months.slice(0, Math.max(0, months.length - unpaid));
      for (const period of paid) {
        let receivedOn = `${period}-${String(3 + Math.floor(rnd() * 9)).padStart(2, '0')}`;
        if (receivedOn > today) receivedOn = today;
        await post(
          '/payments',
          {
            academicYearId: year.id,
            studentIds: [st.id],
            amount: tuitionFor(st.classNo),
            method: 'cash',
            receivedOn,
            payerGuardianId: st.guardianId,
          },
          true,
        );
      }
    }
    progress('Done');
  } finally {
    await api('POST', '/auth/logout', { ...as, reply: z.unknown() }).catch(() => undefined);
  }
}
