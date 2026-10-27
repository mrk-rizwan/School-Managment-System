import type { StudentAttendanceDto } from '../../lib/api/school-attendance-contract';
import type { ChargeDto } from '../../lib/api/school-charges-contract';
import type { ResultDto } from '../../lib/api/school-my-results-contract';
import type { GuardianLinkDto, StudentDetailDto } from '../../lib/api/school-students-contract';
import { STAMP, TODAY, page1 } from './wave-e';

// One student's record for the fidelity capture: Hamza Ali, Class 6 A (DESIGN-BRIEF.md §5.1, §5.5),
// on the specs' fixed day.

const current = {
  enrolmentId: 'e1',
  academicYearId: 'y1',
  academicYearName: '2026-27',
  classId: 'c5',
  className: 'Class 6',
  sectionId: 'sec-a',
  sectionName: 'A',
  rollNo: 14,
};

export const HAMZA: StudentDetailDto = {
  id: 'st1',
  admissionNo: '1042',
  fullName: 'Hamza Ali',
  gender: 'male',
  dateOfBirth: '2014-03-12',
  hasBForm: true,
  bFormMasked: null,
  status: 'active',
  admittedOn: '2019-04-01',
  current,
  userId: null,
  createdAt: STAMP,
  updatedAt: STAMP,
  documentsIncomplete: null,
  notes: null,
  photoDocumentId: null,
};

const link: GuardianLinkDto = {
  id: 'l1',
  studentId: 'st1',
  guardianId: 'g1',
  guardianFullName: 'Imran Ali',
  relationship: 'father',
  isPrimaryContact: true,
  isFeePayer: true,
  canLogin: true,
  phone: '0300 4561237',
  endedAt: null,
  contactCapability: 'whatsapp',
  guardianCnicMasked: null,
  guardianAddress: null,
  guardianUserId: 'u-g1',
};

export const charge = (id: string, period: string, amount: number, status: ChargeDto['status'], outstanding: number): ChargeDto => ({
  id,
  studentId: 'st1',
  studentName: 'Hamza Ali',
  admissionNo: '1042',
  enrolmentId: 'e1',
  className: 'Class 6',
  sectionName: 'A',
  academicYearId: 'y1',
  feeHeadId: 'fh1',
  feeHeadName: 'Tuition',
  kind: 'generated',
  period,
  campaignId: null,
  lateFeeForChargeId: null,
  adjustsChargeId: null,
  concessionId: null,
  grossAmount: amount,
  concessionAmount: 0,
  amount,
  allocatedAmount: amount - outstanding,
  creditedAmount: 0,
  outstanding,
  description: '',
  dueOn: `${period}-10`,
  status,
  settledAt: status === 'settled' ? STAMP : null,
  voidedAt: null,
  voidReason: null,
  waivedAt: null,
  waiveReason: null,
  createdByUserId: 'u-office',
  createdAt: STAMP,
});

const CHARGES = [
  charge('ch4', '2026-10', 4500, 'open', 4500),
  charge('ch3', '2026-09', 4500, 'settled', 0),
  charge('ch2', '2026-08', 4500, 'settled', 0),
  charge('ch1', '2026-07', 4500, 'settled', 0),
];

const marks = ['present', 'present', 'late', 'present', 'absent'] as const;
const ATTENDANCE: StudentAttendanceDto = {
  studentId: 'st1',
  dateFrom: '2026-10-01',
  dateTo: TODAY,
  percentage: 80,
  countedDays: 5,
  teachingDays: 5,
  present: 3,
  absent: 1,
  late: 1,
  onLeave: 0,
  partial: 0,
  excludedLeaveDays: 0,
  unrecorded: 0,
  days: marks.map((status, i) => ({
    date: `2026-10-0${i + 1}`,
    teachingDay: true,
    enrolled: true,
    status,
    value: status === 'absent' ? 0 : 1,
    periods: [],
  })),
};

const RESULT: ResultDto = {
  id: 'r1',
  sheetId: 'rs1',
  sheetVersion: 1,
  imported: false,
  schoolName: 'Green Valley School',
  academicYearId: 'y0',
  academicYearName: '2025-26',
  termId: 't0',
  termName: 'Annual',
  isFinal: false,
  classId: 'c4',
  className: 'Class 5',
  sectionId: 'sec-5a',
  sectionName: 'A',
  enrolmentId: 'e0',
  studentId: 'st1',
  studentName: 'Hamza Ali',
  admissionNo: '1042',
  rollNo: 12,
  totalObtained: 702,
  totalMax: 900,
  percentBp: 7800,
  grade: 'B',
  passed: true,
  failedSubjects: 0,
  position: 6,
  positionOf: 32,
  attendanceBp: 9600,
  remark: null,
  showPosition: true,
  showAttendance: true,
  showRemark: false,
  revised: false,
  publishedAt: '2026-03-28T05:00:00.000Z',
  supersededAt: null,
  subjects: [],
};

export function studentRecordHandler({ method, path }: { method: string; path: string }) {
  if (method !== 'GET') return undefined;
  const reply = (body: unknown) => ({ status: 200, body });
  switch (path) {
    case '/students/st1':
      return reply(HAMZA);
    case '/students/st1/guardian-links':
      return reply(page1([link]));
    case '/students/st1/dues-clearance':
      return reply({ studentId: 'st1', outstanding: 4500, openCharges: [], advance: 0, cleared: false, override: null });
    case '/students/st1/attendance':
      return reply(ATTENDANCE);
    case '/students/st1/results':
      return reply(page1([RESULT]));
    case '/students/st1/fee-statement':
      return reply({
        studentId: 'st1',
        academicYearId: 'y1',
        charges: { data: CHARGES, page: 1, limit: 25, total: CHARGES.length },
        payments: [],
        adjustments: [],
        concessions: [],
        totals: { charged: 18000, concession: 0, adjustments: 0, paid: 13500, outstanding: 4500, advance: 0 },
      });
    case '/students/st1/transport':
      return reply({ current: null, history: [] });
    default:
      return undefined;
  }
}
