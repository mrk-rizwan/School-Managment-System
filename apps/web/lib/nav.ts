import type { Capability } from '@asms/shared';
import {
  ActivityIcon,
  AwardIcon,
  BanknoteIcon,
  BookOpenIcon,
  BookOpenCheckIcon,
  CalendarCheckIcon,
  CalendarOffIcon,
  PlaneIcon,
  ClipboardCheckIcon,
  ClipboardPenLineIcon,
  UserCheckIcon,
  CalendarDaysIcon,
  CalendarClockIcon,
  CalendarRangeIcon,
  BusIcon,
  CircleUserRoundIcon,
  SchoolIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  IdCardIcon,
  KeyRoundIcon,
  LayersIcon,
  LifeBuoyIcon,
  ReceiptTextIcon,
  ReceiptIcon,
  ScrollTextIcon,
  WalletIcon,
  FileTextIcon,
  FileCheckIcon,
  FileUpIcon,
  HouseIcon,
  GraduationCapIcon,
  ChartColumnIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  InboxIcon,
  ListChecksIcon,
  SlidersHorizontalIcon,
  UsersRoundIcon,
  WalletCardsIcon,
  type LucideIcon,
} from 'lucide-react';

/**
 * The sidebar groups, in order (asms-polaris-ui screens-web.md §1). `main` sits at the top with no
 * heading; `settings` is the one Settings entry pinned to the bottom, its pages shown under it.
 */
export const NAV_GROUPS = ['main', 'people', 'teaching', 'money', 'school', 'me', 'settings'] as const;
export type NavGroup = (typeof NAV_GROUPS)[number];
export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  main: '',
  people: 'People',
  teaching: 'Teaching',
  money: 'Money',
  school: 'School',
  me: 'Me',
  settings: 'Settings',
};

/**
 * Sidebar entries. `capability` is the key that shows the entry (plan §7), or a list of keys any
 * one of which shows it; null means every signed-in user of that console sees it. Hiding an entry is a convenience only: the API
 * enforces every capability itself.
 * The school console feeds `visibleNav` from GET /me's effective capabilities.
 */
export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  capability: Capability | readonly Capability[] | null;
  /** Shown only to a session holding this capacity (a guardian's own pages, slice 21; staff pages, slice 37). */
  capacity?: 'staff' | 'guardian' | 'student';
  group: NavGroup;
  /** The entry this one is a sub-item of: shown indented, and only while that entry is current. */
  parent?: string;
};

export const schoolNav: NavItem[] = [
  // Home (asms-polaris-ui screens-web.md §3): what is waiting and today's figures. A family login
  // has its own pages, so its Home entry is its fees or results page instead.
  { href: '/', label: 'Home', icon: HouseIcon, capability: null, capacity: 'staff', group: 'main' },
  // Phase 3 slice 27: the decision queues and the principal's tiles, for whoever holds one of the
  // four decision keys (R227).
  {
    href: '/approvals',
    label: 'Approvals',
    icon: ListChecksIcon,
    // Phase 5 slice 40: the Documents section, for document.verify (office by default).
    // Phase 5 slice 44: the Disputes section, for attendance.staff.manage (office and principal).
    // Since the approved inbox (2026-11-02): result sheets and corrections (result.approve) and
    // concessions (concession.grant) too.
    capability: [
      'payment.verify',
      'collection.handover.confirm',
      'expense.approve',
      'staff.leave.approve',
      'document.verify',
      'attendance.staff.manage',
      'result.approve',
      'concession.grant',
    ],
    group: 'main',
  },
  // Every signed-in person reads the messages addressed to them (contracts/slice-14.md §7).
  { href: '/inbox', label: 'Inbox', icon: InboxIcon, capability: null, group: 'main' },

  { href: '/students', label: 'Students', icon: UserRoundIcon, capability: 'student.view', group: 'people' },
  { href: '/guardians', label: 'Guardians', icon: UsersRoundIcon, capability: 'guardian.manage', group: 'people' },
  { href: '/staff', label: 'Staff', icon: IdCardIcon, capability: 'staff.view', group: 'people' },
  // Phase 3 slice 24: the approvers' queue and the leave types (staff.leave.approve,
  // school.settings.manage).
  {
    href: '/leave',
    label: 'Staff leave',
    icon: CalendarOffIcon,
    capability: ['staff.leave.approve', 'school.settings.manage'],
    group: 'people',
    parent: '/staff',
  },
  // Phase 5 slice 40: the verification queue and the incomplete-admissions report.
  { href: '/documents', label: 'Documents', icon: FileCheckIcon, capability: 'document.verify', group: 'people' },
  // Phase 4 slice 34: the certificates register (contracts/slice-34.md §8).
  { href: '/certificates', label: 'Certificates', icon: AwardIcon, capability: 'certificate.issue', group: 'people' },

  // Registers are read with either key and written with mark (contracts/slice-11.md §1.1).
  {
    href: '/attendance',
    label: 'Attendance',
    icon: ClipboardCheckIcon,
    capability: ['attendance.student.mark', 'attendance.student.view_all'],
    group: 'teaching',
  },
  {
    href: '/staff-attendance',
    label: 'Staff attendance',
    icon: UserCheckIcon,
    capability: 'attendance.staff.manage',
    group: 'teaching',
    parent: '/attendance',
  },
  // Phase 5 slice 37: every staff member reads any section's week (@RequireStaff); versions,
  // substitutions and the grid need timetable.manage (contracts/slice-37.md §7).
  { href: '/timetable', label: 'Timetable', icon: CalendarClockIcon, capability: null, capacity: 'staff', group: 'teaching' },
  // Office staff do not hold diary.write by default, so they do not see the diary (slice-13 §1.1).
  { href: '/diary', label: 'Diary', icon: BookOpenCheckIcon, capability: 'diary.write', group: 'teaching' },
  // Phase 4 slice 30: tests and exams of the caller's sections and subjects, or the school's with
  // marks.view_all (contracts/slice-30.md §8).
  { href: '/marks', label: 'Marks', icon: ClipboardPenLineIcon, capability: ['marks.enter', 'marks.view_all'], group: 'teaching' },
  // Phase 4 slice 31: the section result sheets the caller reads (contracts/slice-31.md §9).
  {
    href: '/results/sheets',
    label: 'Results',
    icon: GraduationCapIcon,
    capability: ['marks.enter', 'marks.view_all', 'result.approve'],
    group: 'teaching',
  },
  // Phase 4 slice 32: corrections of marks on published results (contracts/slice-32.md §8).
  {
    href: '/results/corrections',
    label: 'Mark corrections',
    icon: ClipboardPenLineIcon,
    capability: ['result.approve', 'marks.view_all'],
    group: 'teaching',
    parent: '/results/sheets',
  },
  // Phase 4 slice 33: the result reports from the stored rows (contracts/slice-33.md §3).
  {
    href: '/results/reports',
    label: 'Result reports',
    icon: ChartColumnIcon,
    capability: 'marks.view_all',
    group: 'teaching',
    parent: '/results/sheets',
  },
  // Phase 4 slice 35: the year-end promotion sheets (contracts/slice-35.md).
  { href: '/promotion', label: 'Promotion', icon: GraduationCapIcon, capability: 'assessment.define', group: 'teaching' },
  // Phase 4 slice 33: a guardian's children's results and the student's own (/me/*).
  { href: '/my-children/results', label: "Children's results", icon: GraduationCapIcon, capability: null, capacity: 'guardian', group: 'teaching' },
  { href: '/my-results', label: 'My results', icon: GraduationCapIcon, capability: null, capacity: 'student', group: 'teaching' },

  // Fee heads and the fee structure are read with any finance key; writes need fee_head.manage
  // (phase-3-financial.md slice 18). Teachers hold none of these.
  {
    href: '/fees',
    label: 'Fees',
    icon: BanknoteIcon,
    capability: ['fee_head.manage', 'charge.create', 'fee.statement.view', 'payment.record', 'payment.verify'],
    group: 'money',
  },
  // Phase 3 slice 21: a guardian's children's fees, receipts and deposit slips (/me/*).
  { href: '/my-children', label: "Children's fees", icon: WalletCardsIcon, capability: null, capacity: 'guardian', group: 'money' },
  // Recorders, approvers and report readers (phase-3-financial.md slice 23).
  {
    href: '/expenses',
    label: 'Expenses',
    icon: ReceiptIcon,
    capability: ['expense.record', 'expense.approve', 'finance.report.view'],
    group: 'money',
  },
  // Phase 3 slice 25: payroll runs and advances (payroll.view; payroll.run writes).
  { href: '/payroll', label: 'Payroll', icon: WalletIcon, capability: ['payroll.view', 'payroll.run'], group: 'money' },
  // Phase 3 slice 22
  { href: '/reports', label: 'Finance reports', icon: ChartColumnIcon, capability: 'finance.report.view', group: 'money' },

  // Every staff member may read the published calendar (@RequireStaff); drafts and writes need
  // holiday.manage (contracts/slice-10.md §1).
  { href: '/calendar', label: 'Calendar', icon: CalendarDaysIcon, capability: null, capacity: 'staff', group: 'school' },
  // Phase 5 slice 38: every staff member reads the published events (@RequireStaff); drafts and
  // writes need holiday.manage (contracts/slice-38.md §6).
  { href: '/events', label: 'Events', icon: CalendarRangeIcon, capability: null, capacity: 'staff', group: 'school' },
  // Phase 5 slice 41: vehicles, routes, amounts and riders (transport.manage: principal and office).
  { href: '/transport', label: 'Transport', icon: BusIcon, capability: 'transport.manage', group: 'school' },
  // Senders read their own announcements, or every one with .school (contracts/slice-14.md §1.1).
  {
    href: '/announcements',
    label: 'Announcements',
    icon: MegaphoneIcon,
    capability: ['announcement.send.scope', 'announcement.send.school'],
    group: 'school',
  },

  // Every staff member reads their own record (@RequireStaff, contracts/slice-12.md §4.4), their
  // own leave (slice 24) and their own payslips (slice 25).
  { href: '/my-attendance', label: 'My attendance', icon: CalendarCheckIcon, capability: null, capacity: 'staff', group: 'me' },
  { href: '/my-leave', label: 'My leave', icon: PlaneIcon, capability: null, capacity: 'staff', group: 'me' },
  { href: '/my-payslips', label: 'My payslips', icon: FileTextIcon, capability: null, capacity: 'staff', group: 'me' },
  // Every signed-in school user: email, password (slice 2).
  { href: '/account', label: 'Your account', icon: CircleUserRoundIcon, capability: null, group: 'me' },

  // Every staff member may read the academic structure (@RequireStaff); writes are per capability.
  { href: '/academics', label: 'Academic structure', icon: BookOpenIcon, capability: null, capacity: 'staff', group: 'settings' },
  {
    href: '/settings',
    label: 'School settings',
    icon: SettingsIcon,
    capability: 'school.settings.manage',
    group: 'settings',
  },
  // WhatsApp, the SMS allow list, usage and test messages (contracts/slice-9.md §5, §14).
  {
    href: '/settings/messaging',
    label: 'Messaging',
    icon: MessageSquareIcon,
    capability: 'school.settings.manage',
    group: 'settings',
  },
  // The settings screen's own sections (mockups/settings.html; its section list is
  // app/(school)/settings/_lib/sections.ts). Payment accounts are read with any finance key.
  {
    href: '/settings/payment-accounts',
    label: 'Payment accounts',
    icon: WalletIcon,
    capability: ['fee_head.manage', 'charge.create', 'fee.statement.view', 'payment.record'],
    group: 'settings',
  },
  { href: '/settings/device', label: 'Biometric device', icon: SettingsIcon, capability: 'school.settings.manage', group: 'settings' },
  {
    href: '/settings/subscription',
    label: 'Subscription',
    icon: ReceiptTextIcon,
    capability: 'school.settings.manage',
    group: 'settings',
  },
  { href: '/settings/support', label: 'Support access', icon: LifeBuoyIcon, capability: 'school.settings.manage', group: 'settings' },
  {
    href: '/users',
    label: 'User accounts',
    icon: ShieldCheckIcon,
    capability: 'user.account.manage',
    group: 'settings',
  },
  // Readable with user.account.manage, so the office can name a custom role; writes need
  // role.manage, which only a principal holds (contracts/slice-7.md §1, §9).
  {
    href: '/custom-roles',
    label: 'Custom roles',
    icon: KeyRoundIcon,
    capability: 'user.account.manage',
    group: 'settings',
  },
  // Phase 5 slice 43: commencement imports (past results: result.publish + assessment.define;
  // opening balances: charge.create + the principal role). Shown to result.publish holders: the
  // principal by default; the page explains itself to anyone else.
  { href: '/imports', label: 'Imports', icon: FileUpIcon, capability: 'result.publish', group: 'settings' },
  // Phase 5 slice 46: the audit log (audit.view, principal by default; inert on a default password).
  { href: '/audit', label: 'Audit log', icon: ScrollTextIcon, capability: 'audit.view', group: 'settings' },
];

// Platform admins hold no capabilities (plan §7): their console shows every entry.
export const platformNav: NavItem[] = [
  { href: '/platform/schools', label: 'Schools', icon: SchoolIcon, capability: null, group: 'main' },
  { href: '/platform/messaging', label: 'Delivery health', icon: ActivityIcon, capability: null, group: 'main' },
  // Slice 26: platform billing.
  { href: '/platform/plans', label: 'Plans', icon: LayersIcon, capability: null, group: 'main' },
  { href: '/platform/invoices', label: 'Invoices', icon: ReceiptTextIcon, capability: null, group: 'main' },
  // Phase 5 slice 45: support sessions and their read-only views.
  { href: '/platform/support', label: 'Support access', icon: LifeBuoyIcon, capability: null, group: 'main' },
  { href: '/platform/settings', label: 'Platform settings', icon: SlidersHorizontalIcon, capability: null, group: 'settings' },
];

export function visibleNav(
  items: NavItem[],
  capabilities: ReadonlySet<string>,
  capacities: ReadonlySet<string> = new Set(),
): NavItem[] {
  return items.filter((item) => {
    if (item.capacity !== undefined && !capacities.has(item.capacity)) return false;
    if (item.capability === null) return true;
    const any: readonly string[] = typeof item.capability === 'string' ? [item.capability] : item.capability;
    return any.some((capability) => capabilities.has(capability));
  });
}

/** The current entry: the longest href the path is at or under, so /settings/messaging lights Messaging only. */
export function currentHref(items: readonly NavItem[], pathname: string): string | undefined {
  return items
    .map((item) => item.href)
    .filter((href) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
}
