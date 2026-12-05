// TanStack Query keys, in one place so a wipe or an invalidation names exactly what it means
// (slice-16 §3.1's normative table). Dates are YYYY-MM-DD in school time; a page is part of a key.
export const queryKeys = {
  me: ['me'] as const,
  calendar: (dateFrom: string, dateTo: string) => ['me', 'calendar', dateFrom, dateTo] as const,
  cacheRow: (key: string) => ['cache-row', key] as const,

  // Teacher
  classSections: (classId: string) => ['classes', classId, 'sections'] as const,
  register: (sectionId: string, date: string, period: number) =>
    ['sections', sectionId, 'register', date, period] as const,
  markChanges: (markId: string, page: number) =>
    ['attendance-marks', markId, 'changes', page] as const,
  sectionDiary: (sectionId: string, dateFrom: string, dateTo: string, page: number) =>
    ['sections', sectionId, 'diary', dateFrom, dateTo, page] as const,
  subjects: ['subjects'] as const,
  studentRemarks: (studentId: string, page: number) =>
    ['students', studentId, 'remarks', page] as const,

  // Phase 4 slice 30: Marks (a section's tests, a test's grid, a class's subject list).
  assessments: (sectionId: string) => ['assessments', 'section', sectionId] as const,
  assessmentGrid: (assessmentId: string) => ['assessments', 'grid', assessmentId] as const,
  classSubjects: (classId: string) => ['classes', classId, 'subjects'] as const,

  // Parent, student, staff
  /**
   * A family read (slice-16 §5): a guardian's child (`studentId`) or the student's own (null) —
   * ['me','children',id,…] or ['me','student',…], then the resource and its key parts
   * (attendance: dateFrom, dateTo; diary: dateFrom, dateTo, page; remarks: page).
   */
  family: (
    studentId: string | null,
    resource: 'attendance' | 'diary' | 'remarks',
    ...parts: (string | number)[]
  ) =>
    [
      ...(studentId === null ? ['me', 'student'] : ['me', 'children', studentId]),
      resource,
      ...parts,
    ] as const,
  staffAttendance: (dateFrom: string, dateTo: string) =>
    ['me', 'staff', 'attendance', dateFrom, dateTo] as const,
  /** Phase 3 slice 21: a child's Fees — dues, claims, receipts — and its prefix for invalidation. */
  fees: (studentId: string) => ['me', 'children', studentId, 'fees'] as const,
  feesDues: (studentId: string) => ['me', 'children', studentId, 'fees', 'dues'] as const,
  feesClaims: (studentId: string) => ['me', 'children', studentId, 'fees', 'claims'] as const,
  feesReceipts: (studentId: string) => ['me', 'children', studentId, 'fees', 'receipts'] as const,

  // Principal (16b): Today and Announce
  unrecorded: (date: string, page: number) =>
    ['attendance-registers', date, 'unrecorded', page] as const,
  dailySummary: (date: string, page: number) =>
    ['attendance-reports', 'daily-summary', date, page] as const,
  activeStaff: (page: number) => ['staff', 'active', page] as const,
  staffAssignments: (staffId: string) => ['staff', staffId, 'assignments'] as const,
  /** The leave approval's cover picker: the first page of active staff. */
  coverStaff: ['approvals', 'staff', 'active'] as const,
  messagingUsage: ['messaging', 'usage'] as const,
  announcements: (page: number) => ['announcements', page] as const,
  announcement: (id: string) => ['announcements', 'one', id] as const,
  delivery: (id: string) => ['announcements', 'one', id, 'delivery'] as const,
  classes: (page: number) => ['classes', page] as const,

  /** G3: Home's Money card (online only, never cached on the phone). */
  moneyCollected: (date: string) => ['finance-reports', 'collections', date] as const,
  moneyCash: (date: string) => ['finance-reports', 'daily-cash', date] as const,
  /** G3: Home's Coming up card, the school's next published events (online only). */
  comingUp: (from: string) => ['events', 'coming-up', from] as const,

  // Phase 3 slice 27: the Approvals tab (online only, never cached on the phone).
  approvals: ['me', 'approvals'] as const,
  /** Phase 5 slice 44: the staff member's own attendance disputes (online only, never cached). */
  myDisputes: ['me', 'staff', 'attendance-disputes'] as const,
  /** Phase 4 slice 31: a result sheet (online only, never cached on the phone). */
  resultSheet: (id: string) => ['result-sheets', id] as const,
  yearTerms: (yearId: string) => ['academic-years', yearId, 'terms'] as const,
  /**
   * Phase 4 slice 33: a child's (`studentId`) or the student's own (null) results, a card and the
   * class tests (online only, never cached on the phone: withholding is decided at read time).
   */
  familyResults: (studentId: string | null, ...parts: (string | number)[]) =>
    [
      ...(studentId === null ? ['me', 'student'] : ['me', 'children', studentId]),
      'results',
      ...parts,
    ] as const,

  /**
   * Phase 5 slice 37: the teacher's week, and a child's (`studentId`) or the student's own (null)
   * section week (online only, never cached on the phone).
   */
  staffTimetable: (weekOf: string) => ['me', 'staff', 'timetable', weekOf] as const,
  familyTimetable: (studentId: string | null, date: string) =>
    [
      ...(studentId === null ? ['me', 'student'] : ['me', 'children', studentId]),
      'timetable',
      date,
    ] as const,

  /**
   * Phase 5 slice 38: the teacher's events (`mine`), one event, its roster and its payments, and
   * a child's (`studentId`) or the student's own (null) events (online only, never cached).
   */
  staffEvents: ['events', 'mine'] as const,
  event: (id: string) => ['events', 'one', id] as const,
  eventRoster: (id: string) => ['events', 'one', id, 'participation'] as const,
  eventPayments: (id: string) => ['events', 'one', id, 'payments'] as const,
  familyEvents: (studentId: string | null) =>
    [...(studentId === null ? ['me', 'student'] : ['me', 'children', studentId]), 'events'] as const,

  /** Phase 5 slice 41: a child's or the student's own route, and a driver's routes (online only). */
  familyTransport: (studentId: string | null) =>
    [...(studentId === null ? ['me', 'student'] : ['me', 'children', studentId]), 'transport'] as const,
  driverRoutes: ['me', 'staff', 'transport-routes'] as const,

  // Everyone (16b): the inbox
  inbox: (category: string, page: number) => ['me', 'inbox', category, page] as const,
  inboxItem: (id: string) => ['me', 'inbox', 'item', id] as const,

  // Rows on the device (local tables), refreshed whenever the outbox changes.
  local: ['local'] as const,
  localRegister: (sectionId: string, date: string, period: number) =>
    ['local', 'register', sectionId, date, period] as const,
  localDiary: (sectionId: string) => ['local', 'diary', sectionId] as const,
  localRemarks: (studentId: string) => ['local', 'remarks', studentId] as const,
  localClaims: (studentId: string) => ['local', 'claims', studentId] as const,
  localAssessments: (sectionId: string) => ['local', 'assessments', sectionId] as const,
  localMarks: (ref: string) => ['local', 'marks', ref] as const,
  /** A section's cached roster, for a test made on the device (slice 30). */
  localRoster: (sectionId: string) => ['local', 'roster', sectionId] as const,
};

/** Prefixes for invalidation after a write reaches the server (slice-16 §3.1). */
export const invalidationKeys = {
  register: (sectionId: string, date: string, period: number) => [
    queryKeys.register(sectionId, date, period),
    ['attendance-registers', date],
    ['attendance-reports'],
  ],
  sectionDiary: (sectionId: string) => [['sections', sectionId, 'diary']],
  studentRemarks: (studentId: string) => [['students', studentId, 'remarks']],
};
