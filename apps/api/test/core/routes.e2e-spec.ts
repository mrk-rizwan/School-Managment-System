// Route and OpenAPI hygiene over the REAL application (no test-only modules): the R68 table of
// every route's guard with its argument (route-guards.ts, slice 17), the R68 snapshot of routes
// that need no capability, the §3.9 rule that every operation documents the error
// envelope, R66 (every id in the document is a string) and the R57 audit classification of
// every state-changing route.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RequestMethod, Type } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { MODULE_METADATA } from '@nestjs/common/constants';
import { MetadataScanner, ModulesContainer, Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { OpenAPIObject } from '@nestjs/swagger';
import { Client } from 'pg';
import {
  AuthenticatedOnly,
  DefaultPasswordInert,
  DeviceToken,
  PlatformSession,
  Public,
  RequireCapability,
  RequireCapacity,
  RequireStaff,
  Webhook,
} from '../../src/common/auth/route-access';
import { Capability, DEFAULT_PASSWORD_INERT_ACTIONS, type DefaultPasswordInertAction } from '@asms/shared';
import { API_PREFIX } from '../../src/common/http';
import { buildOpenApiDocuments } from '../../src/openapi-documents';
import { PlatformModule } from '../../src/modules/platform/platform.module';
import { createTestApp } from './app';
import { byPathThenMethod, ROUTE_GUARDS } from './route-guards';

type Access =
  | 'public'
  | 'authenticated-only'
  | 'capability'
  | 'platform-session'
  | 'staff'
  | 'capacity'
  | 'webhook'
  | 'device-token';
interface Route {
  method: string;
  path: string;
  access: Access[];
  /** The declared guard with its argument: capabilities, capacity, provider or platform level. */
  guard: string;
  handler: string;
  /** The @PlatformSession level, if declared. */
  level: string | undefined;
  /** The @DefaultPasswordInert action, if declared (rule 24's reach, R355). */
  inert: DefaultPasswordInertAction | undefined;
  /** Whether the controller belongs to PlatformModule's module tree. */
  inPlatformModule: boolean;
}

// The metadata keys are private to route-access.ts. Rather than restating the strings here,
// each decorator is applied to a throwaway class and the key it writes is read back, so a
// renamed key cannot make this test silently look for the wrong thing.
function keyOf(decorator: ClassDecorator): string {
  class Probe {}
  decorator(Probe);
  const [key] = Reflect.getMetadataKeys(Probe) as unknown[];
  if (typeof key !== 'string') throw new Error('decorator wrote no string metadata key');
  return key;
}
const ACCESS_KEYS: [Access, string][] = [
  ['public', keyOf(Public())],
  ['authenticated-only', keyOf(AuthenticatedOnly())],
  ['capability', keyOf(RequireCapability(Capability.STUDENT_VIEW))],
  ['platform-session', keyOf(PlatformSession())],
  ['staff', keyOf(RequireStaff())],
  ['capacity', keyOf(RequireCapacity('guardian'))],
  ['webhook', keyOf(Webhook('waha'))],
  // Phase 5 slice 44 (R348): the biometric device's route, no session.
  ['device-token', keyOf(DeviceToken())],
];
const PLATFORM_KEY = keyOf(PlatformSession());
// Not an access rule: rule 24's extra refusal, recorded in the R68 table as ` + inert: <action>`
// (contracts/slice-37.md §9, slice-46.md §5), so adding or dropping a marker is a visible diff.
const INERT_KEY = keyOf(DefaultPasswordInert('audit_log.view'));

/**
 * A guard as the R68 table records it: the decorator and what it was given. @RequireCapability's
 * list is ANY-of and kept in its declared order; @RequireCapacity names the capacity, @Webhook the
 * provider, @PlatformSession the level. The flag decorators are their label alone.
 */
function guardText(label: Access, value: unknown): string {
  if (Array.isArray(value)) return `${label}: ${value.map(String).join(' | ')}`;
  if (typeof value === 'string') return `${label}: ${value}`;
  return label;
}

/** PlatformModule and every module it imports, recursively. */
function platformModuleTree(): Set<unknown> {
  const found = new Set<unknown>();
  const visit = (module: unknown): void => {
    if (typeof module !== 'function' || found.has(module)) return;
    found.add(module);
    const imports: unknown = Reflect.getMetadata(MODULE_METADATA.IMPORTS, module);
    if (Array.isArray(imports)) imports.forEach(visit);
  };
  visit(PlatformModule);
  return found;
}

const joinPath = (...parts: string[]): string =>
  '/' +
  parts
    .flatMap((p) => p.split('/'))
    .filter((p) => p.length > 0)
    .join('/');

const asArray = (value: string | string[] | undefined): string[] =>
  value === undefined ? [''] : Array.isArray(value) ? value : [value];

/**
 * Every route Nest registered, with the access decorators on its handler or controller.
 *
 * Enumeration walks Nest's own module graph (ModulesContainer, each module's controllers, their
 * methods via MetadataScanner, the @Get/@Post metadata on each) because only there is the
 * handler function available, and the access decorators live on the handler and its class. The
 * Express router alone has paths but not handlers. The path is rebuilt as global prefix +
 * controller path + method path; a second test checks that rebuilt set against the Express
 * router stack, so a route the walk misses or mis-paths (versioning, prefix exclusions, a route
 * registered outside a controller) fails the suite rather than escaping the snapshot.
 */
function nestRoutes(app: NestExpressApplication): Route[] {
  const reflector = new Reflector();
  const scanner = new MetadataScanner();
  const routes: Route[] = [];
  const platformTree = platformModuleTree();
  for (const module of app.get(ModulesContainer).values()) {
    for (const wrapper of module.controllers.values()) {
      const controller = wrapper.metatype as Type | null;
      if (!controller) continue;
      const controllerPaths = asArray(
        reflector.get<string | string[] | undefined>(PATH_METADATA, controller),
      );
      const proto = controller.prototype as Record<string, unknown>;
      for (const name of scanner.getAllMethodNames(proto)) {
        const handler = proto[name];
        if (typeof handler !== 'function') continue;
        const method = reflector.get<RequestMethod | undefined>(METHOD_METADATA, handler);
        const methodPaths = reflector.get<string | string[] | undefined>(PATH_METADATA, handler);
        if (method === undefined || methodPaths === undefined) continue;
        const declared = ACCESS_KEYS.flatMap(([label, key]): [Access, unknown][] => {
          const value = reflector.getAllAndOverride<unknown>(key, [handler, controller]);
          return value === undefined ? [] : [[label, value]];
        });
        const access = declared.map(([label]) => label);
        const inert = reflector.getAllAndOverride<DefaultPasswordInertAction | undefined>(INERT_KEY, [handler, controller]);
        const guard =
          declared.map(([label, value]) => guardText(label, value)).join(' + ') +
          (inert === undefined ? '' : ` + inert: ${inert}`);
        for (const c of controllerPaths) {
          for (const m of asArray(methodPaths)) {
            routes.push({
              method: RequestMethod[method],
              path: joinPath(API_PREFIX, c, m),
              access,
              guard,
              handler: `${controller.name}.${name}`,
              level: reflector.getAllAndOverride<string | undefined>(PLATFORM_KEY, [handler, controller]),
              inert,
              inPlatformModule: platformTree.has(module.metatype),
            });
          }
        }
      }
    }
  }
  return routes;
}

interface ExpressLayer {
  route?: { path: string | string[]; methods: Record<string, boolean> };
}

// Nest's own catch-all under the global prefix (the not-found handler and the error relay),
// registered with router.all for every method. It serves no controller and is the one route
// layer the comparison below ignores, by exact path.
const NEST_CATCH_ALL = `/${API_PREFIX}{/*splat}`;

/** What Express actually serves: "METHOD path" for every route layer on the app router. */
function expressRoutes(app: NestExpressApplication): string[] {
  const stack = app.getHttpAdapter().getInstance().router.stack as ExpressLayer[];
  return stack.flatMap(({ route }) =>
    route === undefined || route.path === NEST_CATCH_ALL
      ? []
      : Object.keys(route.methods).flatMap((method) =>
          (Array.isArray(route.path) ? route.path : [route.path]).map(
            (path) => `${method === '_all' ? 'ALL' : method.toUpperCase()} ${path}`,
          ),
        ),
  );
}

// R68 snapshot: every route reachable without a capability. Adding an entry here is a
// reviewed change: a new @Public(), @AuthenticatedOnly() or @RequireStaff() route widens what an
// anonymous caller, any signed-in user or any staff member can reach, and must be agreed in
// review, not just appended (contract slice-2 §1).
const NO_CAPABILITY_ROUTES: [string, string, Access][] = [
  ['GET', '/api/v1/academic-years', 'staff'],
  ['GET', '/api/v1/academic-years/:id', 'staff'],
  // Phase 4 slice 29: a year's terms and result rules, read by any staff member (the teacher's
  // marks screens show the term and the pass mark).
  ['GET', '/api/v1/academic-years/:id/result-settings', 'staff'],
  ['GET', '/api/v1/academic-years/:id/terms', 'staff'],
  ['POST', '/api/v1/auth/forgot-password', 'public'],
  ['POST', '/api/v1/auth/login', 'public'],
  ['POST', '/api/v1/auth/logout', 'authenticated-only'],
  ['POST', '/api/v1/auth/reset-password', 'public'],
  ['POST', '/api/v1/auth/verify-email', 'public'],
  ['GET', '/api/v1/calendar/teaching-days', 'staff'],
  ['GET', '/api/v1/classes', 'staff'],
  ['GET', '/api/v1/classes/:id', 'staff'],
  ['GET', '/api/v1/classes/:id/sections', 'staff'],
  ['GET', '/api/v1/classes/:id/subjects', 'staff'],
  // Phase 5 slice 38 (rule 32): events are read by any staff member (drafts by holiday.manage
  // only); participation and payments admit staff and check the duty scope per request (404
  // outside it).
  ['GET', '/api/v1/events', 'staff'],
  ['GET', '/api/v1/events/:id', 'staff'],
  ['GET', '/api/v1/events/:id/participation', 'staff'],
  ['GET', '/api/v1/events/:id/payments', 'staff'],
  ['POST', '/api/v1/events/:id/payments', 'staff'],
  ['POST', '/api/v1/events/:id/record-participation', 'staff'],
  ['GET', '/api/v1/health', 'public'],
  ['GET', '/api/v1/holidays', 'staff'],
  ['GET', '/api/v1/holidays/:id', 'staff'],
  // Phase 3 slice 24: any active staff member reads the leave types.
  ['GET', '/api/v1/leave-types', 'staff'],
  ['GET', '/api/v1/me', 'authenticated-only'],
  // Phase 3 slice 27: any staff member asks; the answer holds only the sections of the keys held.
  ['GET', '/api/v1/me/approvals', 'staff'],
  ['GET', '/api/v1/me/calendar', 'authenticated-only'],
  ['POST', '/api/v1/me/change-email', 'authenticated-only'],
  ['POST', '/api/v1/me/change-password', 'authenticated-only'],
  // Phase 4 slice 33 (R286): class-test marks as entered, capacity scope.
  ['GET', '/api/v1/me/children/:id/assessments', 'capacity'],
  // contracts/slice-11.md §1.1, §1.4 (R130): a guardian's child's attendance, capacity scope.
  ['GET', '/api/v1/me/children/:id/attendance', 'capacity'],
  // contracts/slice-13.md §1.1, §1.2 (R163): a guardian's child, by the capacity scope.
  ['GET', '/api/v1/me/children/:id/diary-entries', 'capacity'],
  ['GET', '/api/v1/me/children/:id/diary-entries/:entryId/attachment', 'capacity'],
  ['GET', '/api/v1/me/children/:id/diary-entries/:entryId/thumbnail', 'capacity'],
  // Phase 5 slice 40 (R322): the child's document checklist, status and fixed text only.
  ['GET', '/api/v1/me/children/:id/documents', 'capacity'],
  // Phase 3 slice 21 (R198): a child's dues and deposit claims, by the capacity scope.
  ['GET', '/api/v1/me/children/:id/dues', 'capacity'],
  // Phase 5 slice 38 (R315): published events of the child's sections, the child's own charge only.
  ['GET', '/api/v1/me/children/:id/events', 'capacity'],
  ['GET', '/api/v1/me/children/:id/payment-claims', 'capacity'],
  ['POST', '/api/v1/me/children/:id/payment-claims', 'capacity'],
  ['GET', '/api/v1/me/children/:id/payment-claims/:claimId', 'capacity'],
  ['PATCH', '/api/v1/me/children/:id/payment-claims/:claimId', 'capacity'],
  ['GET', '/api/v1/me/children/:id/payment-claims/:claimId/image', 'capacity'],
  ['GET', '/api/v1/me/children/:id/payment-claims/:claimId/thumbnail', 'capacity'],
  ['POST', '/api/v1/me/children/:id/payment-claims/:claimId/withdraw', 'capacity'],
  ['GET', '/api/v1/me/children/:id/remarks', 'capacity'],
  // Phase 4 slice 33 (R274, R285, R286): a child's published results and class tests, capacity scope.
  ['GET', '/api/v1/me/children/:id/results', 'capacity'],
  ['GET', '/api/v1/me/children/:id/results/:resultId', 'capacity'],
  // Phase 5 slice 37 (R308): the family timetable, names only.
  ['GET', '/api/v1/me/children/:id/timetable', 'capacity'],
  // Phase 5 slice 41 (R330): the child's route, stop, pickup time and driver name.
  ['GET', '/api/v1/me/children/:id/transport', 'capacity'],
  ['POST', '/api/v1/me/devices', 'authenticated-only'],
  // contracts/slice-14.md §7 (R166): any live session's own inbox, by person at read time.
  ['GET', '/api/v1/me/inbox', 'authenticated-only'],
  ['GET', '/api/v1/me/inbox/:id', 'authenticated-only'],
  ['GET', '/api/v1/me/inbox/:id/attachment', 'authenticated-only'],
  ['GET', '/api/v1/me/inbox/:id/thumbnail', 'authenticated-only'],
  // Phase 3 slice 18: where a guardian can pay.
  ['GET', '/api/v1/me/payment-accounts', 'capacity'],
  // Phase 3 slice 21 (R198): the family's receipts, their own children's lines only.
  ['GET', '/api/v1/me/receipts', 'capacity'],
  ['GET', '/api/v1/me/receipts/:id', 'capacity'],
  ['POST', '/api/v1/me/sessions/revoke-others', 'authenticated-only'],
  // contracts/slice-12.md §1 (R135): any active staff member reads their own attendance.
  ['GET', '/api/v1/me/staff/attendance', 'staff'],
  // Phase 5 slice 44 (R346): the caller's own attendance disputes.
  ['GET', '/api/v1/me/staff/attendance-disputes', 'staff'],
  ['POST', '/api/v1/me/staff/attendance-disputes', 'staff'],
  ['POST', '/api/v1/me/staff/attendance-disputes/:id/withdraw', 'staff'],
  // Phase 3 slice 20: any active staff member's own cash in hand and handovers (the user from the
  // session only); opening one needs payment.record.
  ['GET', '/api/v1/me/staff/cash-handovers', 'staff'],
  // Phase 5 slice 38 §3.3: an event collector hands over their own cash; without payment.record
  // only while they hold some (checked in the service).
  ['POST', '/api/v1/me/staff/cash-handovers', 'staff'],
  // Phase 5 slice 39 (R321): the staff member's own live contract and its scan.
  ['GET', '/api/v1/me/staff/contract', 'staff'],
  ['GET', '/api/v1/me/staff/contract/document', 'staff'],
  ['GET', '/api/v1/me/staff/custody', 'staff'],
  // Phase 3 slice 24: any active staff member's own leave and the leave types.
  ['GET', '/api/v1/me/staff/leave-balance', 'staff'],
  ['GET', '/api/v1/me/staff/leave-requests', 'staff'],
  ['POST', '/api/v1/me/staff/leave-requests', 'staff'],
  ['GET', '/api/v1/me/staff/leave-requests/:id', 'staff'],
  ['POST', '/api/v1/me/staff/leave-requests/:id/cancel', 'staff'],
  // Phase 3 slice 25: any active staff member's own salary and payslips (R217).
  ['GET', '/api/v1/me/staff/payslips', 'staff'],
  ['GET', '/api/v1/me/staff/payslips/:id', 'staff'],
  ['GET', '/api/v1/me/staff/payslips/:id/print', 'staff'],
  ['GET', '/api/v1/me/staff/salary-structure', 'staff'],
  // Phase 5 slice 37: the caller's own week.
  ['GET', '/api/v1/me/staff/timetable', 'staff'],
  // Phase 5 slice 41 (R330): the routes whose vehicle names the caller as driver; names and stops.
  ['GET', '/api/v1/me/staff/transport-routes', 'staff'],
  // Phase 4 slice 33 (R286): class-test marks as entered, capacity scope.
  ['GET', '/api/v1/me/student/assessments', 'capacity'],
  // contracts/slice-11.md §1.1: the student's own attendance.
  ['GET', '/api/v1/me/student/attendance', 'capacity'],
  // contracts/slice-13.md §1.1, §1.2: the student's own diary and remarks.
  ['GET', '/api/v1/me/student/diary-entries', 'capacity'],
  ['GET', '/api/v1/me/student/diary-entries/:entryId/attachment', 'capacity'],
  ['GET', '/api/v1/me/student/diary-entries/:entryId/thumbnail', 'capacity'],
  ['GET', '/api/v1/me/student/documents', 'capacity'],
  ['GET', '/api/v1/me/student/events', 'capacity'],
  ['GET', '/api/v1/me/student/remarks', 'capacity'],
  // Phase 4 slice 33: the student's own results and class tests (the student from the session).
  ['GET', '/api/v1/me/student/results', 'capacity'],
  ['GET', '/api/v1/me/student/results/:resultId', 'capacity'],
  ['GET', '/api/v1/me/student/timetable', 'capacity'],
  ['GET', '/api/v1/me/student/transport', 'capacity'],
  // Phase 3 slice 21 (R199): a guardian's deposit slip, under /me (R78) with a daily cap.
  ['POST', '/api/v1/me/uploads', 'capacity'],
  ['POST', '/api/v1/platform/auth/login', 'public'],
  ['GET', '/api/v1/sections/:id', 'staff'],
  // Phase 5 slice 37 (§1.1): every staff member reads any section's week.
  ['GET', '/api/v1/sections/:id/timetable', 'staff'],
  ['GET', '/api/v1/subjects', 'staff'],
  ['GET', '/api/v1/subjects/:id', 'staff'],
];

// Contract slice-1 §1: the platform auth routes and their @PlatformSession level. Reviewed like
// the snapshot above: an 'any' or 'password-change' route is reachable before the second factor
// or before the seeded password is changed.
const PLATFORM_AUTH_ROUTES: [string, string, string][] = [
  ['POST', '/api/v1/platform/auth/change-password', 'password-change'],
  ['POST', '/api/v1/platform/auth/logout', 'any'],
  ['POST', '/api/v1/platform/auth/totp/confirm', 'any'],
  ['POST', '/api/v1/platform/auth/totp/enrol', 'any'],
  ['GET', '/api/v1/platform/me', 'any'],
];
const PLATFORM_PREFIX = '/api/v1/platform/';

// R57 / plan §3.7: what every state-changing route writes to the audit trail. Each entry is
// either the audit actions the route records (audit_log, or platform_audit_log under
// /platform) or `none:` with the reason it records nothing. A new POST/PATCH/PUT/DELETE route
// fails the guard below until it is classified here, which is a reviewed change: "none" must
// be argued, not defaulted. Behaviour is proved per action in the suites (R57's own list in
// test/access/audit-trail.e2e-spec.ts).
type AuditClass = string[] | `none: ${string}`;
const MUTATION_AUDIT: Record<string, AuditClass> = {
  'POST /api/v1/academic-years': ['academic_year.created'],
  // contracts/slice-11.md §11. An identical replay is a 200 with no row.
  'POST /api/v1/attendance-arrivals': ['attendance_mark.arrival_recorded'],
  'POST /api/v1/attendance-marks/:id/amend': ['attendance_mark.amended'],
  'POST /api/v1/sections/:id/submit-register': ['attendance_register.submitted', 'attendance_register.amended'],
  'PATCH /api/v1/academic-years/:id': ['academic_year.updated'],
  'POST /api/v1/academic-years/:id/activate': ['academic_year.activated'],
  'POST /api/v1/academic-years/:id/close': ['academic_year.closed'],
  // Phase 4 slice 29 (contracts/slice-29.md §6). Unskipping records academic_term.skipped with
  // held: true; a repeat of either is a 200 with no row.
  'POST /api/v1/academic-years/:id/terms': ['academic_term.created'],
  'PATCH /api/v1/terms/:id': ['academic_term.updated'],
  'POST /api/v1/terms/:id/skip-class': ['academic_term.skipped'],
  'POST /api/v1/terms/:id/unskip-class': ['academic_term.skipped'],
  'PATCH /api/v1/academic-years/:id/result-settings': ['result_settings.updated'],
  // Phase 4 slice 30 (contracts/slice-30.md §7). Plan §7.1: marks entry before submission writes
  // no audit row; the supersedes chain with entered_by/at is the history.
  'POST /api/v1/assessments': 'none: a class test is its own record (created_by, created_at); plan §7.1 audits only its edit and void',
  'PATCH /api/v1/assessments/:id': ['assessment.updated'],
  'POST /api/v1/assessments/:id/submit-marks': 'none: marks entry is recorded by the marks supersedes chain with entered_by/at (plan §7.1)',
  'POST /api/v1/assessments/:id/void': ['assessment.voided'],
  'POST /api/v1/marks/:id/excuse': ['mark.excused'],
  'POST /api/v1/terms/:id/set-up-exams': ['exams.set_up'],
  // Phase 4 slice 35 (contracts/slice-35.md §5). A replayed open or apply writes no row; apply's
  // withdrawals and completions write the student's status change through StudentsService.
  'POST /api/v1/sections/:id/promotion-sheets': ['promotion_sheet.opened'],
  'PATCH /api/v1/promotion-sheets/:id': ['promotion_sheet.decided'],
  // Slice 41 (§2.7): apply also ends the year's live route assignments.
  'POST /api/v1/promotion-sheets/:id/apply': ['promotion_sheet.applied', 'student.status_changed', 'transport_assignment.ended'],
  'POST /api/v1/promotion-sheets/:id/cancel': ['promotion_sheet.cancelled'],
  // Phase 4 slice 31 (contracts/slice-31.md §7). A repeated create answers the open version and
  // writes no row; remarks are a draft's text, recorded by their row (written_by).
  'POST /api/v1/sections/:id/result-sheets': ['result_sheet.created'],
  'PATCH /api/v1/result-sheets/:id': 'none: a term remark is a draft sheet text recorded by its row (written_by); plan §7.1 audits the sheet transitions',
  'POST /api/v1/result-sheets/:id/submit': ['result_sheet.submitted'],
  'POST /api/v1/result-sheets/:id/return': ['result_sheet.returned'],
  'POST /api/v1/result-sheets/:id/approve': ['result_sheet.approved', 'result_sheet.published'],
  'POST /api/v1/result-sheets/:id/publish': ['result_sheet.published'],
  // Phase 4 slice 32 (contracts/slice-32.md §6). A replayed request writes no row; the prints (GETs)
  // write result.printed and result_sheet.printed, read back in test/results/report-cards.
  'POST /api/v1/marks/:id/correct': ['mark_correction.requested'],
  'POST /api/v1/mark-corrections/:id/approve': ['mark_correction.approved'],
  'POST /api/v1/mark-corrections/:id/reject': ['mark_correction.rejected'],
  'POST /api/v1/mark-corrections/:id/withdraw': ['mark_correction.withdrawn'],
  'POST /api/v1/admissions': ['guardian.created', 'student.admitted', 'charge.admission_fee', 'concession.created'],
  'POST /api/v1/auth/forgot-password': 'none: issues a reset token only; the account is unchanged until it is used',
  'POST /api/v1/auth/login': ['user.login_on_default_password', 'login_failure_spike'],
  'POST /api/v1/auth/logout': 'none: ends the caller own session only',
  'POST /api/v1/auth/reset-password': ['user.password_reset_by_token'],
  'POST /api/v1/auth/verify-email': ['user.email_verified'],
  'POST /api/v1/classes': ['class.created'],
  'PATCH /api/v1/classes/:id': ['class.updated', 'class.subjects_updated'],
  'POST /api/v1/classes/:id/archive': ['class.archived'],
  'POST /api/v1/classes/:id/copy-sections': ['class.sections_copied'],
  'POST /api/v1/classes/:id/sections': ['section.created'],
  'POST /api/v1/custom-roles': ['custom_role.created'],
  'PATCH /api/v1/custom-roles/:id': ['custom_role.updated'],
  'POST /api/v1/custom-roles/:id/archive': ['custom_role.archived'],
  // Phase 5 slice 40 (contracts/slice-40.md §2.2): a decision is final; a repeat is refused.
  'POST /api/v1/documents/:id/verify': ['document.verified'],
  'POST /api/v1/documents/:id/reject': ['document.rejected'],
  'PATCH /api/v1/enrolments/:id': ['enrolment.roll_no_set'],
  'POST /api/v1/enrolments/:id/change-class': ['enrolment.class_changed'],
  'POST /api/v1/enrolments/:id/change-section': ['enrolment.section_changed'],
  // contracts/slice-10.md §11. A repeated publish or cancel is an unchanged 200 with no row.
  'POST /api/v1/holidays': ['holiday.created'],
  'PATCH /api/v1/holidays/:id': ['holiday.updated'],
  'POST /api/v1/holidays/:id/cancel': ['holiday.cancelled'],
  'POST /api/v1/holidays/:id/publish': ['holiday.published'],
  'POST /api/v1/grants/:id/end': ['capability_grant.ended'],
  'PATCH /api/v1/guardian-links/:id': ['guardian_link.updated'],
  'POST /api/v1/guardian-links/:id/end': ['guardian_link.ended'],
  'POST /api/v1/guardians': ['guardian.created'],
  'PATCH /api/v1/guardians/:id': ['guardian.updated'],
  'POST /api/v1/guardians/:id/issue-login': ['user.login_issued'],
  'POST /api/v1/guardians/lookup': 'none: a read carried in a body so the CNIC stays out of the URL',
  'POST /api/v1/me/change-email': ['user.email_changed'],
  'POST /api/v1/me/change-password': ['user.password_changed'],
  'POST /api/v1/me/devices': 'none: a push address of the caller own session, refreshed often; grants nothing',
  'POST /api/v1/me/sessions/revoke-others': ['user.sessions_revoked'],
  // contracts/slice-9.md §5, §12.
  'POST /api/v1/messaging/test': ['messaging.test_sent'],
  'POST /api/v1/messaging/whatsapp/connect-cloud-api': ['whatsapp.cloud_api_connected'],
  'POST /api/v1/messaging/whatsapp/disable': ['whatsapp.disabled'],
  'POST /api/v1/messaging/whatsapp/pair': ['whatsapp.pairing_started'],
  'POST /api/v1/platform/auth/change-password': ['platform_user.password_changed'],
  'POST /api/v1/platform/auth/login': ['platform_user.login'],
  // Slice 45 (R349): logout also closes the caller's open support sessions, each in both logs.
  'POST /api/v1/platform/auth/logout': ['support_session.closed'],
  'POST /api/v1/platform/auth/totp/confirm': ['platform_user.totp_enrolled'],
  'POST /api/v1/platform/auth/totp/enrol': 'none: a pending secret, inert until confirm (audited there)',
  'POST /api/v1/platform/schools': ['school.created'],
  'PATCH /api/v1/platform/schools/:id': ['school.updated'],
  'POST /api/v1/platform/schools/:id/change-status': ['school.status_changed'],
  'PATCH /api/v1/platform/settings': ['platform_settings.updated'],
  // Phase 5 slice 45 (contracts/slice-45.md §2): both logs. Opening first expires the caller's and
  // the school's stale sessions; the support views are GETs, each writing support.read.
  'POST /api/v1/platform/schools/:id/support-sessions': ['support_session.opened', 'support_session.expired'],
  'POST /api/v1/platform/support-sessions/:id/close': ['support_session.closed'],
  'POST /api/v1/school/support-sessions/:id/revoke': ['support_session.revoked'],
  // Phase 3 slice 26 (contracts/slice-26.md §4).
  'POST /api/v1/platform/plans': ['platform_plan.created'],
  'PATCH /api/v1/platform/plans/:id': ['platform_plan.updated'],
  'POST /api/v1/platform/plans/:id/archive': ['platform_plan.archived'],
  'POST /api/v1/platform/invoices/issue-month': ['platform_invoice.issued'],
  'POST /api/v1/platform/invoices/:id/record-payment': ['platform_invoice.paid'],
  'POST /api/v1/platform/invoices/:id/void': ['platform_invoice.voided'],
  'POST /api/v1/platform/schools/:id/assign-plan': ['platform_subscription.assigned'],
  'POST /api/v1/platform/schools/:id/unpin-plan': ['platform_subscription.unpinned'],
  'POST /api/v1/platform/schools/:id/use-plan-allowance': ['school.sms_cap_override_cleared'],
  'POST /api/v1/platform/schools/:id/issue-principal-login': [
    'staff.created',
    'user.principal_login_issued',
    'school.principal_login_issued',
  ],
  // Development only (DEMO_DATA_ENABLED): issues the demo principal, then fills the school over
  // the school's own routes as that principal, each audited by its own route.
  'POST /api/v1/platform/schools/:id/demo-data': [
    'staff.created',
    'user.principal_login_issued',
    'school.principal_login_issued',
    'user.password_marked_chosen',
    'school.demo_data_started',
  ],
  'PATCH /api/v1/school/settings': ['school_settings.updated'],
  // Phase 3 slice 18 (phase-3-financial.md R230). A repeated archive or disable writes no row.
  'POST /api/v1/fee-heads': ['fee_head.created'],
  'PATCH /api/v1/fee-heads/:id': ['fee_head.updated'],
  'POST /api/v1/fee-heads/:id/archive': ['fee_head.archived'],
  'POST /api/v1/fee-structures': ['fee_structure.created'],
  'POST /api/v1/fee-structures/copy': ['fee_structure.copied'],
  'POST /api/v1/payment-accounts': ['payment_account.created'],
  'POST /api/v1/payment-accounts/:id/disable': ['payment_account.disabled'],
  // Phase 3 slice 19 (contracts/slice-19.md §2). A replayed create writes no row; a requested run
  // is audited again by its job (charge_run.completed, against the requester); scheduled runs and
  // late fees have no actor and are recorded by their charge_runs and charges rows.
  'POST /api/v1/charges': ['charge.created'],
  'POST /api/v1/charges/generate-month': ['charge_run.requested'],
  'POST /api/v1/charges/:id/void': ['charge.voided'],
  'POST /api/v1/charges/:id/waive': ['charge.waived'],
  'POST /api/v1/charges/:id/adjust': ['charge.adjusted'],
  'POST /api/v1/concessions': ['concession.created'],
  'POST /api/v1/concessions/:id/approve': ['concession.approved'],
  'POST /api/v1/concessions/:id/reject': ['concession.rejected'],
  'POST /api/v1/concessions/:id/end': ['concession.ended'],
  'POST /api/v1/charge-campaigns': ['charge_campaign.created'],
  'PATCH /api/v1/charge-campaigns/:id': ['charge_campaign.updated'],
  'POST /api/v1/charge-campaigns/preview-targets': 'none: a read carried in a body; it writes nothing',
  'POST /api/v1/charge-campaigns/:id/generate': ['charge_campaign.generate_requested'],
  'POST /api/v1/charge-campaigns/:id/cancel': ['charge_campaign.cancelled'],
  // Phase 3 slice 20 (contracts/slice-20.md §2). A replayed create writes no row; the advance a
  // job applies is recorded by the system actor (charge.advance_applied), not a route.
  'POST /api/v1/payments/preview': 'none: a read carried in a body; it writes nothing',
  'POST /api/v1/payments': ['payment.recorded'],
  'POST /api/v1/payments/:id/void': ['payment.voided'],
  'POST /api/v1/payments/:id/refund': ['payment.refunded'],
  'POST /api/v1/payments/:id/reverse-refund': ['payment.refund_reversed'],
  'POST /api/v1/payments/:id/carry-forward': ['payment.carried_forward'],
  'POST /api/v1/payments/:id/carry-forward/undo': ['payment.carry_forward_reversed'],
  'POST /api/v1/me/staff/cash-handovers': ['cash_handover.opened'],
  'POST /api/v1/cash-handovers': ['cash_handover.opened'],
  'POST /api/v1/cash-handovers/:id/confirm': ['cash_handover.confirmed'],
  'POST /api/v1/cash-handovers/:id/resolve-shortfall': ['cash_handover.shortfall_resolved'],
  // Phase 3 slice 21 (contracts/slice-21.md §2). A replayed claim, the same slip sent again and a
  // staged upload write no row; a verification records the payment as the counter does.
  'POST /api/v1/payment-claims/:id/verify': ['payment_claim.verified', 'payment.recorded', 'charge.waived'],
  'POST /api/v1/payment-claims/:id/reject': ['payment_claim.rejected'],
  'POST /api/v1/me/children/:id/payment-claims': ['payment_claim.submitted'],
  'PATCH /api/v1/me/children/:id/payment-claims/:claimId': ['payment_claim.image_attached'],
  'POST /api/v1/me/children/:id/payment-claims/:claimId/withdraw': ['payment_claim.withdrawn'],
  'POST /api/v1/me/uploads': 'none: a staged upload is not a record; committing it to a claim is audited as payment_claim.submitted or payment_claim.image_attached',
  // Phase 3 slice 22 (contracts/slice-22.md §2): the reminders sent on demand (with their counts)
  // and the dues-clearance override, which is its audit row (R204).
  'POST /api/v1/fee-reminders/send': ['fee_reminder.sent'],
  'POST /api/v1/students/:id/dues-clearance/override': ['dues_clearance.overridden'],
  // Phase 4 slice 34 (contracts/slice-34.md §7). A replayed issue or reissue writes no row; the
  // print (a GET) writes certificate.printed, read back in test/certificates. The first issue
  // that defaults the signatory also writes school_settings.updated (§6).
  'POST /api/v1/students/:id/certificates': ['certificate.issued', 'school_settings.updated'],
  'POST /api/v1/certificates/:id/reissue': ['certificate.reissued'],
  'POST /api/v1/certificates/:id/void': ['certificate.voided'],
  // Phase 5 slice 37 (contracts/slice-37.md §5). A replayed create writes no row; a repeated void
  // answers 200 unchanged and writes none.
  // Phase 5 slice 38 (contracts/slice-38.md §5). A replayed create or payment writes no row; a
  // repeated duty end and an unchanged participation write none; publish writes the campaign's
  // rows when charged, cancel the charges' and the campaign's.
  'POST /api/v1/events': ['event.created'],
  'PATCH /api/v1/events/:id': ['event.updated'],
  'POST /api/v1/events/:id/duties': ['event_duty.added'],
  'POST /api/v1/event-duties/:id/end': ['event_duty.ended'],
  'POST /api/v1/events/:id/publish': ['event.published', 'charge_campaign.created', 'charge_campaign.generate_requested'],
  'POST /api/v1/events/:id/cancel': ['event.cancelled', 'charge.voided', 'charge.adjusted', 'charge_campaign.cancelled'],
  'POST /api/v1/events/:id/complete': ['event.completed'],
  'POST /api/v1/events/:id/record-participation': ['event_participation.recorded'],
  'POST /api/v1/events/:id/payments': ['event_payment.recorded', 'payment.recorded'],
  'POST /api/v1/expenses/:id/tag-event': ['expense.event_tagged'],
  'POST /api/v1/sections/:id/timetable-versions': ['timetable_version.created'],
  'POST /api/v1/timetable-versions/:id/void': ['timetable_version.voided'],
  'POST /api/v1/sections/:id/timetable-substitutions': ['timetable_substitution.created'],
  'POST /api/v1/timetable-substitutions/:id/void': ['timetable_substitution.voided'],
  // Phase 3 slice 23 (contracts/slice-23.md §3). A replayed create, a no-op patch and the same
  // receipt sent again write no row.
  'POST /api/v1/expenses': ['expense.recorded'],
  'PATCH /api/v1/expenses/:id': ['expense.updated'],
  'PATCH /api/v1/expenses/:id/receipt': ['expense.receipt_attached'],
  'POST /api/v1/expenses/:id/approve': ['expense.approved'],
  'POST /api/v1/expenses/:id/reject': ['expense.rejected'],
  'POST /api/v1/expenses/:id/void': ['expense.voided'],
  // Phase 3 slice 24 (contracts/slice-24.md §4). A repeated archive writes no row; a replayed
  // create writes none.
  'POST /api/v1/leave-types': ['leave_type.created'],
  'POST /api/v1/leave-types/:id/archive': ['leave_type.archived'],
  'POST /api/v1/me/staff/leave-requests': ['leave_request.created'],
  'POST /api/v1/me/staff/leave-requests/:id/cancel': ['leave_request.cancelled', 'teacher_assignment.ended'],
  'POST /api/v1/leave-requests': ['leave_request.created'],
  'POST /api/v1/leave-requests/:id/approve': ['leave_request.approved', 'teacher_assignment.created'],
  'POST /api/v1/leave-requests/:id/reject': ['leave_request.rejected'],
  'POST /api/v1/leave-requests/:id/end-early': ['leave_request.ended_early', 'teacher_assignment.ended'],
  // Phase 3 slice 25 (contracts/slice-25.md §8). A replayed create or adjustment writes no row; the
  // pay-day job audits as the system actor (payroll_run.auto_prepared, A19).
  'POST /api/v1/staff/:id/salary-structure': ['salary_structure.created'],
  // Phase 5 slice 39 (contracts/slice-39.md §4). A replayed create and a repeated refusal write no row.
  'POST /api/v1/staff/:id/contracts': ['staff_contract.created'],
  'POST /api/v1/staff-contracts/:id/renew': ['staff_contract.renewed'],
  'POST /api/v1/staff-contracts/:id/end': ['staff_contract.ended'],
  // Phase 5 slice 41 (contracts/slice-41.md §2). A no-op patch and a replayed start write no row;
  // a start over capacity also writes transport.capacity_exceeded (R331).
  'POST /api/v1/vehicles': ['vehicle.created'],
  'PATCH /api/v1/vehicles/:id': ['vehicle.updated'],
  'POST /api/v1/vehicles/:id/retire': ['vehicle.retired'],
  'POST /api/v1/transport-routes': ['transport_route.created'],
  'PATCH /api/v1/transport-routes/:id': ['transport_route.updated'],
  'POST /api/v1/transport-routes/:id/archive': ['transport_route.archived'],
  'POST /api/v1/transport-routes/:id/amounts': ['transport_amount.set'],
  'POST /api/v1/transport-route-amounts/:id/void': ['transport_amount.voided'],
  // Phase 5 slice 43 (contracts/slice-43.md §2). A replayed preview or commit writes no row; a
  // commit refused for an expired preview fails it (import.failed).
  'POST /api/v1/imports/past-results': ['import.previewed'],
  'POST /api/v1/imports/opening-balances': ['import.previewed'],
  'POST /api/v1/imports/:id/commit': ['import.committed', 'import.failed'],
  'POST /api/v1/transport-routes/:id/assignments': ['transport_assignment.started', 'transport.capacity_exceeded'],
  'POST /api/v1/transport-assignments/:id/end': ['transport_assignment.ended'],
  'POST /api/v1/salary-advances': ['salary_advance.granted', 'expense.recorded'],
  'POST /api/v1/salary-advances/:id/write-off': ['salary_advance.written_off'],
  'POST /api/v1/payroll-runs': ['payroll_run.prepared'],
  'POST /api/v1/payroll-runs/:id/payslips': ['payslip.added'],
  'POST /api/v1/payroll-runs/:id/recompute': ['payroll_run.recomputed'],
  'POST /api/v1/payroll-runs/:id/finalise': ['payroll_run.finalised'],
  'POST /api/v1/payslips/:id/adjust': ['payslip.adjusted'],
  'POST /api/v1/payslips/:id/mark-paid': ['payslip.paid'],
  'PATCH /api/v1/sections/:id': ['section.updated'],
  'POST /api/v1/sections/:id/archive': ['section.archived'],
  'POST /api/v1/staff': ['staff.created'],
  'PATCH /api/v1/staff/:id': ['staff.updated'],
  // Slice 39 (R318): leaving also ends the live contract (staff_contract.ended, via end_employment).
  'POST /api/v1/staff/:id/change-status': ['staff.status_changed', 'staff_contract.ended'],
  'POST /api/v1/staff/:id/issue-login': ['user.login_issued', 'user.reset_on_staff_link'],
  'POST /api/v1/staff/:id/teacher-assignments': ['teacher_assignment.created', 'teacher_assignment.ended'],
  // contracts/slice-12.md §6. An identical replay is a 200 with no row.
  'POST /api/v1/staff-attendance/submit': ['staff_attendance.recorded', 'staff_attendance.amended'],
  'POST /api/v1/staff-attendance/:id/amend': ['staff_attendance_mark.amended'],
  // Phase 5 slice 44 (contracts/slice-44.md §4). An unchanged device user id writes no row; the
  // punch route audits only refused punches (no actor: a device, not a person); the punch rows are
  // the record of the rest. An approval that changes the mark also writes the mark's amendment.
  'POST /api/v1/school/device-token/rotate': ['device_token.rotated'],
  // Turning the device off when no token is set writes nothing.
  'POST /api/v1/school/device-token/revoke': ['device_token.revoked'],
  'POST /api/v1/device-punches': ['device_punch.rejected'],
  'PATCH /api/v1/staff/:id/device-user': ['staff.device_user_set'],
  'POST /api/v1/me/staff/attendance-disputes': ['attendance_dispute.raised'],
  'POST /api/v1/me/staff/attendance-disputes/:id/withdraw': ['attendance_dispute.withdrawn'],
  'POST /api/v1/staff-attendance-disputes/:id/approve': ['attendance_dispute.approved', 'staff_attendance_mark.amended'],
  'POST /api/v1/staff-attendance-disputes/:id/reject': ['attendance_dispute.rejected'],
  // Slice 41 (§2.7): a withdrawal or transfer also ends the live route assignments.
  'POST /api/v1/students/:id/change-status': ['student.status_changed', 'transport_assignment.ended'],
  'POST /api/v1/students/:id/documents': ['document.added'],
  'POST /api/v1/students/:id/guardian-links': ['guardian_link.created'],
  'POST /api/v1/students/:id/issue-login': ['user.login_issued'],
  'POST /api/v1/students/:id/readmit': ['student.readmitted', 'charge.admission_fee', 'concession.created', 'concession.ended', 'concession.rejected'],
  // contracts/slice-13.md §9. A replayed create and a no-op patch write no row.
  'POST /api/v1/sections/:id/diary-entries': ['diary_entry.created'],
  'PATCH /api/v1/diary-entries/:id': ['diary_entry.updated'],
  'POST /api/v1/students/:id/remarks': ['remark.created'],
  'POST /api/v1/remarks/:id/correct': ['remark.corrected'],
  // contracts/slice-14.md §10 (R152). A replayed create, a no-op patch and a retried send or
  // cancel write no row; the scheduled job is not audited (no actor).
  'POST /api/v1/announcements': ['announcement.created'],
  'PATCH /api/v1/announcements/:id': ['announcement.updated'],
  'POST /api/v1/announcements/:id/send': ['announcement.scheduled', 'announcement.sent'],
  'POST /api/v1/announcements/:id/cancel': ['announcement.cancelled'],
  'POST /api/v1/announcements/preview-audience': 'none: a read carried in a body; it writes nothing',
  'PATCH /api/v1/students/:id': ['student.updated'],
  'POST /api/v1/students/lookup': 'none: a read carried in a body so the B-Form stays out of the URL',
  'POST /api/v1/subjects': ['subject.created'],
  'PATCH /api/v1/subjects/:id': ['subject.updated'],
  'POST /api/v1/subjects/:id/archive': ['subject.archived'],
  'POST /api/v1/teacher-assignments/:id/end': ['teacher_assignment.ended'],
  'POST /api/v1/uploads': 'none: a staged upload is not a record; committing it is audited as document.added, diary_entry.created or announcement.created',
  'POST /api/v1/user-roles/:id/remove': ['user_role.removed'],
  'POST /api/v1/users/:id/disable': ['user.disabled'],
  'POST /api/v1/users/:id/enable': ['user.enabled'],
  'POST /api/v1/users/:id/grants': ['capability_grant.created'],
  'POST /api/v1/users/:id/reset-password': ['user.office_reset'],
  'POST /api/v1/users/:id/roles': ['user_role.assigned'],
  'POST /api/v1/users/:id/sign-out-everywhere': ['user.signed_out_everywhere'],
  // contracts/slice-9.md §8, §12: provider reports have no actor; counters only.
  'POST /api/v1/webhooks/meta': 'none: a provider report with no actor; it moves a delivery forward or counts an inbound message',
  'POST /api/v1/webhooks/waha': 'none: a provider report with no actor; it moves a delivery forward or triggers a health check',
};

/** Every .ts file under `root` that `keep` admits, generated code skipped. */
function tsFiles(root: string, keep: (path: string) => boolean): string[] {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'generated') walk(path);
      } else if (entry.name.endsWith('.ts') && keep(path)) {
        files.push(path);
      }
    }
  };
  walk(root);
  return files;
}

/** The text of every non-generated, non-test source file under src/. */
function sourceText(): string {
  return tsFiles(join(__dirname, '../../src'), (path) => !path.endsWith('.spec.ts'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n');
}

/** The text of each behavioural suite under test/ (this file and its tables excluded). */
function suiteTexts(): string[] {
  const tables = new Set([__filename, join(__dirname, 'route-guards.ts')]);
  return tsFiles(join(__dirname, '..'), (path) => /\.(e2e-)?spec\.ts$/.test(path) && !tables.has(path)).map(
    (file) => readFileSync(file, 'utf8'),
  );
}

/** The audit actions the reviewed table names, once each. */
const auditActions = (): string[] => [
  ...new Set(Object.values(MUTATION_AUDIT).flatMap((c) => (typeof c === 'string' ? [] : c))),
];

/**
 * Audit actions a route writes with no actor, and why (R57 asks for actor, target and reason):
 * the login-spray alarm counts anonymous failures across many usernames, so nobody is the actor.
 */
const ACTORLESS_ACTIONS: Record<string, string> = {
  login_failure_spike: 'anonymous failed logins in a burst, recorded by the alarm, not by a person',
  'device_punch.rejected': 'punches a biometric device sent outside the accepted window, counted per batch; a device is not a person (slice 44)',
  'import.failed': 'a commencement-import preview expired by the daily staged-upload sweep (A19, metadata.job); a commit that finds it expired names its caller (slice 43)',
};

const OPERATIONS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };
const isObject = (v: Json | undefined): v is JsonObject =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isIdName = (name: string): boolean => name === 'id' || /Id$/.test(name);

/** Follows local $refs (#/components/...) to the schema they name. */
function resolve(doc: JsonObject, node: Json | undefined): Json | undefined {
  let current = node;
  for (let hops = 0; isObject(current) && typeof current.$ref === 'string' && hops < 10; hops++) {
    const ref: string = current.$ref;
    current = ref
      .replace(/^#\//, '')
      .split('/')
      .reduce<Json | undefined>((at, key) => (isObject(at) ? at[key] : undefined), doc);
  }
  return current;
}

/** type 'string', or 3.1's ['string', 'null']. Integer, number, an object $ref and untyped fail. */
function isStringSchema(doc: JsonObject, schema: Json | undefined): boolean {
  const s = resolve(doc, schema);
  if (!isObject(s)) return false;
  const t = s.type;
  if (t === 'string') return true;
  return Array.isArray(t) && t.includes('string') && t.every((x) => x === 'string' || x === 'null');
}

/**
 * Walks the whole document (components.schemas, inline schemas in request bodies and responses,
 * every parameter: path, query, header, component) and returns the JSON path of each id-named
 * property or parameter whose schema is not a string.
 */
function nonStringIds(doc: JsonObject): string[] {
  const offenders: string[] = [];
  const walk = (node: Json, path: string): void => {
    if (Array.isArray(node)) {
      node.forEach((child, i) => walk(child, `${path}[${i}]`));
      return;
    }
    if (!isObject(node)) return;
    if (isObject(node.properties)) {
      for (const [name, schema] of Object.entries(node.properties)) {
        if (isIdName(name) && !isStringSchema(doc, schema)) {
          offenders.push(`${path}.properties.${name}`);
        }
      }
    }
    if (typeof node.in === 'string' && typeof node.name === 'string' && isIdName(node.name)) {
      if (!isStringSchema(doc, node.schema)) offenders.push(`${path} (${node.in} ${node.name})`);
    }
    for (const [key, child] of Object.entries(node)) walk(child, `${path}.${key}`);
  };
  walk(doc, '$');
  return offenders;
}

describe('Routes and OpenAPI over the real AppModule', () => {
  let app: NestExpressApplication;
  let routes: Route[];
  let docs: [string, OpenAPIObject][];

  beforeAll(async () => {
    // No test-only modules: this is the route set that ships.
    app = await createTestApp();
    routes = nestRoutes(app);
    const { school, platform } = buildOpenApiDocuments(app);
    docs = [
      ['school', school],
      ['platform', platform],
    ];
  });

  afterAll(async () => {
    await app.close();
  });

  it('enumerates the health route (the walk is not vacuous)', () => {
    expect(routes.map((r) => `${r.method} ${r.path}`)).toContain('GET /api/v1/health');
  });

  it('the enumerated routes are exactly the ones Express serves', () => {
    const fromNest = routes.map((r) => `${r.method} ${r.path}`).sort();
    expect(expressRoutes(app).sort()).toEqual(fromNest);
  });

  it('R57: every state-changing route is classified for audit in the reviewed table', () => {
    const mutating = routes
      .filter((r) => ['POST', 'PATCH', 'PUT', 'DELETE'].includes(r.method))
      .map((r) => `${r.method} ${r.path}`)
      .sort();
    expect(mutating.length).toBeGreaterThan(0);
    expect(mutating).toEqual(Object.keys(MUTATION_AUDIT).sort());
  });

  it('R57: every audit action the table names is written somewhere in src (the table is not stale)', () => {
    const text = sourceText();
    const missing = Object.values(MUTATION_AUDIT)
      .flatMap((c) => (typeof c === 'string' ? [] : c))
      .filter((action) => !text.includes(`'${action}'`));
    expect(missing).toEqual([]);
  });

  it('R57 (slice 17): every audit action the table names is read back by a behavioural suite', () => {
    // The table says what a route writes; a suite that drives the route and reads the row back is
    // what proves it. An action named here and read back by no suite is an unproved claim.
    const suites = suiteTexts();
    expect(suites.length).toBeGreaterThan(50);
    const unproved = auditActions().filter((action) => !suites.some((text) => text.includes(`'${action}'`)));
    expect(unproved.sort()).toEqual([]);
  });

  it('R57 (slice 17): every stored row of a route audit action names its actor and its subject', async () => {
    // Whole tables, every school any suite wrote (tests never truncate): a route that wrote its
    // row without the person who acted, or without what it acted on, is found here.
    const actions = auditActions();
    const checked = actions.filter((a) => !(a in ACTORLESS_ACTIONS));
    expect(Object.keys(ACTORLESS_ACTIONS).filter((a) => !actions.includes(a))).toEqual([]);
    const pg = new Client({ connectionString: process.env.DATABASE_URL });
    await pg.connect();
    try {
      const school = await pg.query<{ action: string; rows: string }>(
        `SELECT action, count(*)::text AS rows FROM audit_log
          WHERE action = ANY($1)
            AND ((actor_user_id IS NULL AND actor_platform_user_id IS NULL) OR subject_id IS NULL)
          GROUP BY action`,
        [checked],
      );
      expect(school.rows).toEqual([]);
      const platform = await pg.query<{ action: string; rows: string }>(
        `SELECT action, count(*)::text AS rows FROM platform_audit_log
          WHERE action = ANY($1) AND (actor_platform_user_id IS NULL OR subject_id IS NULL)
          GROUP BY action`,
        [checked],
      );
      expect(platform.rows).toEqual([]);
      // Not vacuous: rows of these actions exist to be checked.
      const seen = await pg.query<{ n: string }>(
        `SELECT ((SELECT count(*) FROM audit_log WHERE action = ANY($1))
               + (SELECT count(*) FROM platform_audit_log WHERE action = ANY($1)))::text AS n`,
        [checked],
      );
      expect(Number(seen.rows[0]?.n)).toBeGreaterThan(0);
    } finally {
      await pg.end();
    }
  });

  it('R68: every route declares exactly one access decorator', () => {
    const wrong = routes
      .filter((r) => r.access.length !== 1)
      .map((r) => `${r.method} ${r.path} (${r.handler}): [${r.access.join(', ')}]`);
    expect(wrong).toEqual([]);
  });

  it('R68 (slice 17): every route guard, with its capabilities, capacity, provider or level, matches the reviewed table', () => {
    const actual = Object.fromEntries(
      routes
        .map((r): [string, string] => [`${r.method} ${r.path}`, r.guard])
        .sort(([a], [b]) => byPathThenMethod(a, b)),
    );
    if (process.env.PRINT_ROUTE_GUARDS) process.stdout.write(`${JSON.stringify(actual, null, 2)}
`);
    expect(actual).toEqual(ROUTE_GUARDS);
  });

  // Phase 5 R355 (contracts/slice-46.md §5): the list is data. Every marked route is the one its
  // action names in DEFAULT_PASSWORD_INERT_ACTIONS, and every action whose route exists is marked
  // on it. An action whose route a later slice has not built yet is listed here and nowhere else
  // (none since slice 43 built the opening-balance import).
  const INERT_ROUTES_NOT_YET_BUILT: readonly DefaultPasswordInertAction[] = [];

  it('R355: the @DefaultPasswordInert routes are exactly DEFAULT_PASSWORD_INERT_ACTIONS', () => {
    const key = (method: string, path: string) => `${method} /${API_PREFIX}${path}`;
    const marked = Object.fromEntries(
      routes.flatMap((r) => (r.inert === undefined ? [] : [[`${r.method} ${r.path}`, r.inert]])),
    );
    const served = new Set(routes.map((r) => `${r.method} ${r.path}`));
    const expected = Object.fromEntries(
      Object.entries(DEFAULT_PASSWORD_INERT_ACTIONS).flatMap(([action, route]) =>
        served.has(key(route.method, route.path)) ? [[key(route.method, route.path), action]] : [],
      ),
    );
    expect(marked).toEqual(expected);
    const unbuilt = Object.entries(DEFAULT_PASSWORD_INERT_ACTIONS)
      .filter(([, route]) => !served.has(key(route.method, route.path)))
      .map(([action]) => action);
    expect(INERT_ROUTES_NOT_YET_BUILT).toEqual(expect.arrayContaining(unbuilt));
    // Every marked route is a school route (RouteAccessGuard refuses the marker elsewhere, 500).
    expect(
      routes.filter((r) => r.inert !== undefined && !r.access.every((a) => a === 'capability' || a === 'staff')),
    ).toEqual([]);
  });

  it('R68: the routes needing no capability match the reviewed snapshot', () => {
    const open = routes
      .flatMap(({ method, path, access: [only, ...more] }): [string, string, Access][] =>
        only !== undefined &&
        (only === 'public' ||
          only === 'authenticated-only' ||
          only === 'staff' ||
          only === 'capacity') &&
        more.length === 0
          ? [[method, path, only]]
          : [],
      )
      .sort((a, b) => `${a[1]} ${a[0]}`.localeCompare(`${b[1]} ${b[0]}`));
    expect(open).toEqual(NO_CAPABILITY_ROUTES);
  });

  it('R172: every @Webhook route lives under /webhooks/ and appears in no OpenAPI document', () => {
    const hooks = routes.filter((r) => r.access.includes('webhook'));
    expect(hooks.map((r) => `${r.method} ${r.path}`).sort()).toEqual([
      'GET /api/v1/webhooks/meta',
      'POST /api/v1/webhooks/meta',
      'POST /api/v1/webhooks/waha',
    ]);
    for (const [, doc] of docs) {
      expect(Object.keys(doc.paths).filter((path) => path.includes('webhooks'))).toEqual([]);
    }
    // §8.4: no SMS webhook is mounted while Sendpk is pull-only.
    expect(routes.some((r) => r.path.startsWith('/api/v1/webhooks/sms'))).toBe(false);
  });

  it('R80 lifted (contracts/slice-9.md §10 b): no source file under src references ErrorCode.SCHOOL_SUSPENDED, so no route answers it', () => {
    const text = sourceText();
    expect(text).not.toMatch(/ErrorCode\.SCHOOL_SUSPENDED/);
    expect(text).not.toMatch(/AllowWhenSuspended/);
  });

  it('R68, R163: every @RequireCapacity route lives under /me/ (the capacity tree names the capacity)', () => {
    const wrong = routes
      .filter((r) => r.access.includes('capacity'))
      .filter((r) => !r.path.startsWith('/api/v1/me/'))
      .map((r) => `${r.method} ${r.path}`);
    expect(wrong).toEqual([]);
  });

  it('R78: @AuthenticatedOnly and @RequireCapacity are only on /auth/logout and /me/*, so parent and student sessions reach nothing else', () => {
    const wrong = routes
      .filter((r) => r.access.includes('authenticated-only') || r.access.includes('capacity'))
      .filter((r) => !(r.path === '/api/v1/auth/logout' || r.path === '/api/v1/me' || r.path.startsWith('/api/v1/me/')))
      .map((r) => `${r.method} ${r.path}`);
    expect(wrong).toEqual([]);
  });

  it('R65: no GET route lives under an action path (no GET mutates)', () => {
    const wrong = routes
      .filter(
        (r) =>
          r.method === 'GET' &&
          /\/(login|logout|reset-password|verify-email|disable|enable|change-[a-z]+|issue-[a-z-]+)$/.test(r.path),
      )
      .map((r) => r.path);
    expect(wrong).toEqual([]);
  });

  it('R56: platform routes are exactly the PlatformModule routes, all under /platform', () => {
    const wrong = routes
      .filter((r) => r.inPlatformModule !== r.path.startsWith(PLATFORM_PREFIX))
      .map((r) => `${r.method} ${r.path} (${r.handler})`);
    expect(wrong).toEqual([]);
    expect(routes.some((r) => r.inPlatformModule)).toBe(true);
  });

  it('R56: every platform route is @PlatformSession or the one @Public login; nothing else uses @PlatformSession', () => {
    const wrong = routes
      .filter((r) => {
        const platformSession = r.access.includes('platform-session');
        if (!r.path.startsWith(PLATFORM_PREFIX)) return platformSession;
        const isLogin = r.method === 'POST' && r.path === '/api/v1/platform/auth/login';
        return isLogin ? r.access.join() !== 'public' : r.access.join() !== 'platform-session';
      })
      .map((r) => `${r.method} ${r.path} (${r.handler}): [${r.access.join(', ')}]`);
    expect(wrong).toEqual([]);
  });

  it('platform auth routes carry the reviewed levels; every other platform route is level full', () => {
    const platform = routes.filter((r) => r.access.includes('platform-session'));
    const auth = platform
      .filter((r) => r.path.startsWith('/api/v1/platform/auth/') || r.path === '/api/v1/platform/me')
      .map((r): [string, string, string] => [r.method, r.path, r.level ?? ''])
      .sort((a, b) => a[1].localeCompare(b[1]));
    expect(auth).toEqual(PLATFORM_AUTH_ROUTES);
    const notFull = platform
      .filter((r) => !auth.some(([m, p]) => m === r.method && p === r.path) && r.level !== 'full')
      .map((r) => `${r.method} ${r.path}: ${r.level}`);
    expect(notFull).toEqual([]);
  });

  it('OpenAPI: the platform document holds exactly the platform routes; the school document none', () => {
    const [[, school], [, platform]] = docs as [[string, OpenAPIObject], [string, OpenAPIObject]];
    expect(Object.keys(school.paths).filter((p) => p.startsWith(PLATFORM_PREFIX))).toEqual([]);
    const documented = Object.keys(platform.paths).map((p) => p.replace(/\{(\w+)\}/g, ':$1')).sort();
    const served = [...new Set(routes.filter((r) => r.inPlatformModule).map((r) => r.path))].sort();
    expect(documented).toEqual(served);
  });

  it('§3.9: every documented operation has a default response with the error envelope', () => {
    const missing: string[] = [];
    let operations = 0;
    for (const [name, doc] of docs) {
      for (const [path, item] of Object.entries(doc.paths)) {
        for (const verb of OPERATIONS) {
          const operation = item[verb];
          if (!operation) continue;
          operations++;
          const fallback = operation.responses.default;
          const schema =
            fallback && 'content' in fallback
              ? fallback.content?.['application/json']?.schema
              : undefined;
          if (
            !schema ||
            !('$ref' in schema) ||
            schema.$ref !== '#/components/schemas/ApiErrorDto'
          ) {
            missing.push(`${name}: ${verb.toUpperCase()} ${path}`);
          }
        }
      }
    }
    expect(operations).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it('R66: every id and *Id property or parameter in both documents is a string', () => {
    const offenders = docs.flatMap(([name, doc]) =>
      nonStringIds(JSON.parse(JSON.stringify(doc)) as JsonObject).map((p) => `${name}: ${p}`),
    );
    expect(offenders).toEqual([]);
  });

  it('R66: the walker reports integer, number and object-$ref ids wherever they sit', () => {
    const doc: JsonObject = {
      components: {
        schemas: {
          Ok: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              classId: { $ref: '#/components/schemas/Str' },
              guardianId: { type: ['string', 'null'] },
            },
          },
          Str: { type: 'string' },
          Obj: { type: 'object', properties: { id: { type: 'integer' } } },
        },
      },
      paths: {
        '/x': {
          get: {
            parameters: [{ in: 'query', name: 'sectionId', schema: { type: 'number' } }],
            responses: {
              '200': {
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: { parentId: { $ref: '#/components/schemas/Obj' } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    };
    expect(nonStringIds(doc)).toEqual([
      '$.components.schemas.Obj.properties.id',
      '$.paths./x.get.parameters[0] (query sectionId)',
      '$.paths./x.get.responses.200.content.application/json.schema.properties.parentId',
    ]);
  });
});
