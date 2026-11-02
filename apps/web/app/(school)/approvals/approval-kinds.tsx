'use client';

import { Capability, EXPENSE_CATEGORY_LABELS, formatRupees, PAYMENT_METHOD_LABELS, resultTermLabel } from '@asms/shared';
import { DownloadIcon, InfoIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SheetBody, SheetFooter } from '@/components/ui/sheet';
import type { ApprovalsDto } from '@/lib/api/school-approvals-contract';
import { describeApiError } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatDay } from '@/lib/format';
import { useCapabilities } from '@/lib/school-session';
import { STATUS_LABELS } from '../attendance/_lib/attendance-ui';
import { OWN_UPLOAD_HINT, useDocumentDecisions } from '../documents/_lib/documents-ui';
import { useExpenseDecisions } from '../expenses/expense-list';
import { formatMonth } from '../fees/_lib/fees-ui';
import { Decide, FamilyDues, Slip } from '../fees/claims/claim-queue';
import { concessionTerms, useConcessionApproval, useConcessionReject } from '../fees/concessions/concession-queue';
import { useHandoverCount } from '../fees/handovers/handover-desk';
import { leavePeriod, workingDaysLabel } from '../leave/_lib/leave-ui';
import { useLeaveApproval, useLeaveReject } from '../leave/leave-screen';
import { useWithdrawDispute } from '../my-attendance/my-attendance';
import { useCorrectionDecisions } from '../results/corrections/corrections-screen';
import { useSheetDecisions } from '../results/sheets/[id]/result-sheet';
import { useDisputeDecisions, useDisputeNote } from '../staff-attendance/disputes/disputes-queue';
import { downloadDocument } from '../students/_lib/documents';
import { DOCUMENT_TYPE_LABELS } from '../students/_lib/students-ui';

// The Approvals inbox's kinds (mockups/approvals.html): what a row says, and what its sheet shows
// (evidence first, the decision last). Every decision is the queue page's own (its hook or form),
// never a second approve or reject; a reason step opens inside the sheet (InlineReasons).

type Sections = Required<ApprovalsDto>;
export type Kind = keyof Sections;
type ItemOf<K extends Kind> = Sections[K]['items'][number];

/** The tab order (mockups/approvals.html), the queue page each kind keeps, its page size. */
export const KINDS: Record<Kind, { tab: string; one: string; href: string; pageSize: number }> = {
  claims: { tab: 'Deposit slips', one: 'Deposit slip', href: '/fees/claims', pageSize: 25 },
  handovers: { tab: 'Handovers', one: 'Cash handover', href: '/fees/handovers', pageSize: 25 },
  expenses: { tab: 'Expenses', one: 'Expense', href: '/expenses', pageSize: 25 },
  concessions: { tab: 'Concessions', one: 'Concession', href: '/fees/concessions', pageSize: 25 },
  leave: { tab: 'Leave', one: 'Staff leave', href: '/leave', pageSize: 25 },
  // The API pages the sheet queue by ten at most (each row composes its sheet for the own-child flags).
  results: { tab: 'Result sheets', one: 'Result sheet', href: '/results/sheets', pageSize: 10 },
  corrections: { tab: 'Corrections', one: 'Mark correction', href: '/results/corrections', pageSize: 25 },
  documents: { tab: 'Documents', one: 'Document', href: '/documents', pageSize: 25 },
  disputes: { tab: 'Disputes', one: 'Attendance dispute', href: '/staff-attendance/disputes', pageSize: 25 },
};
export const KIND_ORDER = Object.keys(KINDS) as Kind[];

type Tone = 'warning' | 'critical' | 'attention' | 'neutral';

/** One inbox row, whatever its kind. */
export type Row = {
  [K in Kind]: {
    kind: K;
    item: ItemOf<K>;
    key: string;
    title: string;
    details: string;
    by: string;
    amount: number | null;
    badges: { label: string; tone: Tone }[];
  };
}[Kind];

const own = (mine: boolean, label = 'Your own'): Row['badges'] => (mine ? [{ label, tone: 'neutral' }] : []);

const correctionValue = (v: { obtained: number | null; absent: boolean; excused: boolean } | null, max: number) =>
  v === null ? '—' : v.absent ? (v.excused ? 'Absent (excused)' : 'Absent') : `${v.obtained} / ${max}`;

/** What each kind's row says (Request, Details, Asked by, Amount). */
const DESCRIBE: { [K in Kind]: (item: ItemOf<K>) => Omit<Extract<Row, { kind: K }>, 'kind' | 'item' | 'key'> } = {
  claims: (c) => ({
    title: `${c.studentName} · ${c.className}`,
    details: `${PAYMENT_METHOD_LABELS[c.method]}, from ${c.guardianName}${c.reference ? ` · ref ${c.reference}` : ''}`,
    by: c.guardianName,
    amount: c.claimedAmount,
    badges: [...(c.possibleDuplicate ? [{ label: 'Possible duplicate', tone: 'warning' as const }] : []), ...own(c.mine, 'Your family')],
  }),
  handovers: (h) => ({
    title: h.collector.name,
    details: `${h.paymentCount} ${h.paymentCount === 1 ? 'payment' : 'payments'}, handed over ${formatDateTime(h.openedAt)}`,
    by: h.openedByName,
    amount: h.expectedAmount,
    badges: own(h.mine),
  }),
  expenses: (e) => ({
    title: `No. ${e.expenseNo} · ${EXPENSE_CATEGORY_LABELS[e.category]}`,
    details: `${e.description}${e.payee ? ` · paid to ${e.payee}` : ''}`,
    by: e.recordedByName,
    amount: e.amount,
    badges: own(e.mine),
  }),
  concessions: (c) => ({
    title: `${c.studentName} · ${c.className}`,
    details: `${concessionTerms(c)} on ${c.heads.map((h) => h.name).join(', ')} from ${formatMonth(c.effectiveFrom)} · ${c.reason}`,
    by: c.requestedByName ?? '—',
    amount: null,
    badges: own(c.mine, 'Your request'),
  }),
  leave: (l) => ({
    title: `${l.staffName} · ${l.leaveType.name}`,
    details: `${leavePeriod(l)} · ${workingDaysLabel(l.workingDays)}`,
    by: l.staffName,
    amount: null,
    badges: [...(l.sectionsNeedingCover.length > 0 ? [{ label: 'Needs cover', tone: 'attention' as const }] : []), ...own(l.mine)],
  }),
  results: (r) => ({
    title: `${r.className} ${r.sectionName} · ${resultTermLabel(r)}`,
    details: `Version ${r.version}${r.cover ? ' · submitted under a cover' : ''}`,
    by: r.submittedByName ?? '—',
    amount: null,
    badges: [...(r.ownChildFlags.length > 0 ? [{ label: 'Own child', tone: 'critical' as const }] : []), ...own(r.mine, 'You submitted')],
  }),
  corrections: (c) => ({
    title: `${c.studentName} · ${c.className} ${c.sectionName}`,
    details: `${c.subjectName}, ${c.assessmentName}: ${correctionValue(c.from, c.maxMarks)} → ${correctionValue(c.to, c.maxMarks)}`,
    by: c.requestedByName,
    amount: null,
    badges: own(c.mine, 'Your request'),
  }),
  documents: (d) => ({
    title: `${d.student.fullName}${d.student.className ? ` · ${d.student.className}${d.student.sectionName ? ` ${d.student.sectionName}` : ''}` : ''}`,
    details: DOCUMENT_TYPE_LABELS[d.type],
    by: d.uploadedByName ?? '—',
    amount: null,
    badges: own(d.mine, 'Your upload'),
  }),
  disputes: (d) => ({
    title: `${d.staffName} · ${formatDay(d.date)}`,
    details: `${STATUS_LABELS[d.markStatus]} → ${STATUS_LABELS[d.requestedStatus]}${d.markSource === 'device' ? ' · marked by the device' : ''}`,
    by: d.staffName,
    amount: null,
    badges: own(d.mine),
  }),
};

function rowsOf<K extends Kind>(kind: K, items: readonly ItemOf<K>[]): Row[] {
  return items.map((item) => ({ kind, item, key: `${kind}.${item.id}`, ...DESCRIBE[kind](item) }) as Row);
}

/** Every section's items as rows, oldest first across kinds (each kind is oldest first already). */
export function rowsFrom(data: ApprovalsDto, only?: Kind): Row[] {
  const rows: Row[] = [];
  for (const kind of only ? [only] : KIND_ORDER) {
    const section = data[kind];
    if (section) rows.push(...rowsOf(kind, section.items as ItemOf<typeof kind>[]));
  }
  return only ? rows : rows.sort((a, b) => a.item.waitingSince.localeCompare(b.item.waitingSince) || a.key.localeCompare(b.key));
}

export function RowBadges({ badges }: { badges: Row['badges'] }) {
  return badges.map((b) => (
    <Badge key={b.label} variant={b.tone} className="ml-1.5" progress={b.tone === 'warning' || b.tone === 'critical' ? 'partial' : undefined}>
      {b.label}
    </Badge>
  ));
}

// ------------------------------------------------------------------------------- sheet parts

function Section({ title, action, children }: { title?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="grid gap-2 border-t border-border-secondary py-4 first:border-t-0 first:pt-0">
      {(title || action) && (
        <h3 className="flex items-center justify-between text-sm font-semibold">
          {title}
          {action}
        </h3>
      )}
      {children}
    </section>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-text-secondary">{k}</dt>
          <dd className="min-w-0 break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const QueueLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-sm font-normal">
    {children}
  </Link>
);

/** Why the caller sees no decision (separation of duties, rule 13). */
function MineNotice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Alert data-testid="approvals.mine">
      <InfoIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

const SOLE_PRINCIPAL = (queue: string) =>
  ` If you are the school's only principal, decide it on the ${queue} page, where it is recorded as self-approved.`;

/** The footer of a request the caller may not decide: why, and Withdraw where that verb exists. */
function MineFooter({ action }: { action?: React.ReactNode }) {
  return (
    <SheetFooter className="items-center">
      <span className="mr-auto text-xs text-text-secondary">A colleague decides this.</span>
      {action}
    </SheetFooter>
  );
}

/** Approve and the reason step's opener, or the reason step itself while it is open. */
function DecisionFooter({
  reasonOpen,
  reasonStep,
  rejectLabel,
  onReject,
  approveLabel,
  onApprove,
  disabled,
}: {
  reasonOpen: boolean;
  reasonStep: React.ReactNode;
  rejectLabel?: string;
  onReject?: () => void;
  approveLabel: string;
  onApprove: () => void;
  disabled: boolean;
}) {
  return (
    <SheetFooter className={reasonOpen ? 'block' : undefined}>
      {reasonStep}
      {!reasonOpen && (
        <>
          {onReject && (
            <Button variant="outline" disabled={disabled} onClick={onReject} data-testid="approvals.reject">
              {rejectLabel}
            </Button>
          )}
          <Button disabled={disabled} onClick={onApprove} data-testid="approvals.approve">
            {approveLabel}
          </Button>
        </>
      )}
    </SheetFooter>
  );
}

type SheetProps<K extends Kind> = { item: ItemOf<K>; onDecided: () => void };

// --------------------------------------------------------------------------------- the kinds

function ClaimSheet({ item: c, onDecided }: SheetProps<'claims'>) {
  return (
    <>
      <SheetBody>
        {c.mine && (
          <Section>
            <MineNotice title="This slip is your own family's">
              Nobody verifies a payment of their own family. Another member of staff with verify rights decides it.
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.claims.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Child', `${c.studentName} · ${c.className}`],
              ['Paid by', PAYMENT_METHOD_LABELS[c.method]],
              ['Paid on (parent)', formatDate(c.paidOn)],
              ['Reference', c.reference ?? '—'],
              ['Sent by', `${c.guardianName}, ${formatDateTime(c.createdAt)}`],
              ...(c.note ? [['Note', c.note] as [string, string]] : []),
            ]}
          />
          {c.possibleDuplicate && (
            <Alert>
              <AlertDescription>Another slip has the same method, reference and date. Check it is not the same payment twice.</AlertDescription>
            </Alert>
          )}
        </Section>
        {/* The queue's own evidence and decision: the slip, the family's dues, Verify / Not accepted. */}
        <div className="grid gap-4">
          <Slip claim={c} />
          <FamilyDues guardianId={c.guardianId} />
          {!c.mine && <Decide claim={c} onDone={onDecided} />}
        </div>
      </SheetBody>
      {c.mine && <MineFooter />}
    </>
  );
}

function HandoverSheet({ item: h, onDecided }: SheetProps<'handovers'>) {
  const count = useHandoverCount(onDecided);
  return (
    <>
      <SheetBody>
        {h.mine && (
          <Section>
            <MineNotice title="This is your own cash">
              A collector never confirms their own handover. Another member of staff counts it.
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.handovers.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Collector', h.collector.name],
              ...(h.onBehalf ? [['Opened by', h.openedByName] as [string, string]] : []),
              ['Expected', formatRupees(h.expectedAmount)],
              ['Payments', String(h.paymentCount)],
              ['Handed over', formatDateTime(h.openedAt)],
            ]}
          />
        </Section>
        {!h.mine && (
          <Section title="Decision">
            <p className="text-sm text-text-secondary">Enter what you counted; a difference is recorded as a shortfall or a surplus.</p>
            {count.field}
          </Section>
        )}
      </SheetBody>
      {h.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={false}
          reasonStep={null}
          approveLabel={count.pending ? 'Saving…' : 'Confirm count'}
          onApprove={() => count.confirm(h)}
          disabled={!count.ready || count.pending}
        />
      )}
    </>
  );
}

function ExpenseSheet({ item: e }: SheetProps<'expenses'>) {
  const decisions = useExpenseDecisions();
  return (
    <>
      <SheetBody>
        {e.mine && (
          <Section>
            <MineNotice title="You recorded this expense">Nobody decides their own expense. Another approver decides it.</MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.expenses.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Expense', `No. ${e.expenseNo} · ${EXPENSE_CATEGORY_LABELS[e.category]}`],
              ['What for', e.description],
              ...(e.payee ? [['Paid to', e.payee] as [string, string]] : []),
              ['Spent on', formatDay(e.spentOn)],
              ['Paid by', PAYMENT_METHOD_LABELS[e.method]],
              ...(e.reference ? [['Reference', e.reference] as [string, string]] : []),
              ['Amount', formatRupees(e.amount)],
              ['Recorded by', `${e.recordedByName}, ${formatDateTime(e.recordedAt)}`],
              ['Receipt', e.hasReceipt ? 'Attached (download it on the queue page)' : 'None attached'],
            ]}
          />
        </Section>
      </SheetBody>
      {e.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={decisions.rejecting}
          reasonStep={decisions.rejectDialog}
          rejectLabel="Reject…"
          onReject={() => decisions.startReject(e)}
          approveLabel={decisions.approving ? 'Approving…' : 'Approve'}
          onApprove={() => decisions.approve(e)}
          disabled={decisions.approving}
        />
      )}
    </>
  );
}

function ConcessionSheet({ item: c, onDecided }: SheetProps<'concessions'>) {
  const approval = useConcessionApproval(onDecided);
  const rejection = useConcessionReject(onDecided);
  return (
    <>
      <SheetBody>
        {c.mine && (
          <Section>
            <MineNotice title="You asked for this concession">Another principal decides it.</MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={`/students/${c.studentId}`}>Open the student</QueueLink>}>
          <Facts
            rows={[
              ['Student', `${c.studentName} · ${c.className}`],
              ['Concession', concessionTerms(c)],
              ['On', c.heads.map((h) => h.name).join(', ')],
              ['From', formatMonth(c.effectiveFrom)],
              ['Reason', c.reason],
              ['Asked by', `${c.requestedByName ?? '—'}, ${formatDateTime(c.requestedAt)}`],
            ]}
          />
        </Section>
        {!c.mine && <Section title="Decision">{approval.field(c.effectiveFrom)}</Section>}
      </SheetBody>
      {c.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={rejection.open}
          reasonStep={rejection.dialog}
          rejectLabel="Reject…"
          onReject={() => rejection.start(c)}
          approveLabel={approval.pending ? 'Approving…' : 'Approve'}
          onApprove={() => approval.approve(c)}
          disabled={approval.pending}
        />
      )}
    </>
  );
}

function LeaveSheet({ item: l }: SheetProps<'leave'>) {
  const approval = useLeaveApproval(l);
  const rejection = useLeaveReject();
  return (
    <>
      <SheetBody>
        {l.mine && (
          <Section>
            <MineNotice title="This is your own leave">
              Nobody decides their own leave. Another approver decides it.{SOLE_PRINCIPAL('Staff leave')}
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.leave.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Staff member', l.staffName],
              ['Leave', l.leaveType.name],
              ['Dates', `${leavePeriod(l)} · ${workingDaysLabel(l.workingDays)}`],
              ['Reason', l.reason],
              ['Needs cover', l.sectionsNeedingCover.length === 0 ? '—' : l.sectionsNeedingCover.map((s) => s.name).join(', ')],
              ['Asked', formatDateTime(l.requestedAt)],
            ]}
          />
        </Section>
        {!l.mine && <Section title="Decision">{approval.fields}</Section>}
      </SheetBody>
      {l.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={rejection.open}
          reasonStep={rejection.dialog}
          rejectLabel="Reject…"
          onReject={() => rejection.start(l)}
          approveLabel={approval.pending ? 'Working…' : 'Approve'}
          onApprove={approval.approve}
          disabled={!approval.ok || approval.pending}
        />
      )}
    </>
  );
}

function ResultSheetSheet({ item: r }: SheetProps<'results'>) {
  const { can } = useCapabilities();
  const decisions = useSheetDecisions(r.id);
  const publishes = can(Capability.RESULT_PUBLISH);
  return (
    <>
      <SheetBody>
        {r.mine && (
          <Section>
            <MineNotice title="You submitted this sheet">
              The approver is never the submitter. Another approver decides it.{SOLE_PRINCIPAL('result sheet')}
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={`/results/sheets/${r.id}`}>Open the full sheet</QueueLink>}>
          <Facts
            rows={[
              ['Section', `${r.className} ${r.sectionName} · ${resultTermLabel(r)}`],
              ['Submitted', r.submittedAt ? `${formatDateTime(r.submittedAt)} by ${r.submittedByName ?? '—'}` : '—'],
              ['Version', String(r.version)],
              ...(r.cover ? [['Cover', 'Submitted under a cover assignment'] as [string, string]] : []),
            ]}
          />
          {r.ownChildFlags.length > 0 && (
            <Alert variant="destructive">
              <AlertTitle>A contributor is a guardian of a student on this sheet</AlertTitle>
              <AlertDescription>{r.ownChildFlags.map((f) => f.userName).join(', ')}. Check their marks on the full sheet.</AlertDescription>
            </Alert>
          )}
        </Section>
        {!r.mine && publishes && (
          <Section>
            <p className="text-sm text-text-secondary">
              Approving also publishes. Families are told by WhatsApp, the app, or SMS where the school allows it for results.
            </p>
          </Section>
        )}
      </SheetBody>
      {r.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={decisions.returning}
          reasonStep={decisions.returnDialog}
          rejectLabel="Return…"
          onReject={decisions.startReturn}
          approveLabel={publishes ? 'Approve and publish' : 'Approve'}
          onApprove={decisions.approve}
          disabled={decisions.pending}
        />
      )}
    </>
  );
}

function CorrectionSheet({ item: c }: SheetProps<'corrections'>) {
  const { can } = useCapabilities();
  const decisions = useCorrectionDecisions();
  return (
    <>
      <SheetBody>
        {c.mine && (
          <Section>
            <MineNotice title="You asked for this correction">
              The requester never decides their own correction; withdraw it instead.{SOLE_PRINCIPAL('Corrections')}
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.corrections.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Student', `${c.studentName} · ${c.className} ${c.sectionName} · ${c.admissionNo}`],
              ['Assessment', `${c.subjectName}, ${c.assessmentName} · ${c.termName} · ${formatDay(c.heldOn)}`],
              ['Mark now', correctionValue(c.from, c.maxMarks)],
              ['Asks for', correctionValue(c.to, c.maxMarks)],
              ['Reason', c.reason],
              ['Asked by', `${c.requestedByName}, ${formatDateTime(c.requestedAt)}`],
            ]}
          />
        </Section>
        {!c.mine && (
          <Section>
            <p className="text-sm text-text-secondary">Approving issues a revised report card and tells the family.</p>
          </Section>
        )}
      </SheetBody>
      {c.mine ? (
        <SheetFooter className={decisions.open ? 'block' : 'items-center'}>
          {decisions.dialogs}
          {!decisions.open && (
            <>
              <span className="mr-auto text-xs text-text-secondary">A colleague decides this.</span>
              {can(Capability.MARKS_ENTER) && (
                <Button variant="outline" disabled={decisions.busy} onClick={() => decisions.startWithdraw(c)}>
                  Withdraw correction…
                </Button>
              )}
            </>
          )}
        </SheetFooter>
      ) : (
        <DecisionFooter
          reasonOpen={decisions.open}
          reasonStep={decisions.dialogs}
          rejectLabel="Reject…"
          onReject={() => decisions.startReject(c)}
          approveLabel="Approve"
          onApprove={() => decisions.approve(c.id)}
          disabled={decisions.busy}
        />
      )}
    </>
  );
}

function DocumentSheet({ item: d }: SheetProps<'documents'>) {
  const decisions = useDocumentDecisions();
  const [downloading, setDownloading] = useState(false);
  return (
    <>
      <SheetBody>
        {d.mine && (
          <Section>
            <MineNotice title="You uploaded this">{OWN_UPLOAD_HINT} One person never both uploads and verifies.</MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={`/students/${d.student.id}`}>Open the student</QueueLink>}>
          <Facts
            rows={[
              ['Student', `${d.student.fullName} · Adm. ${d.student.admissionNo}`],
              ['Document', DOCUMENT_TYPE_LABELS[d.type]],
              ['Uploaded', `${formatDateTime(d.createdAt)}${d.uploadedByName ? ` by ${d.uploadedByName}` : ''}`],
            ]}
          />
          <div>
            <Button
              variant="outline"
              size="sm"
              disabled={downloading}
              onClick={() => {
                setDownloading(true);
                downloadDocument(d.id)
                  .catch((error: unknown) => toast.error(describeApiError(error)))
                  .finally(() => setDownloading(false));
              }}
            >
              <DownloadIcon />
              Download to check
            </Button>
          </div>
        </Section>
      </SheetBody>
      {d.mine ? (
        <MineFooter />
      ) : (
        <DecisionFooter
          reasonOpen={decisions.rejecting}
          reasonStep={decisions.rejectDialog}
          rejectLabel="Reject…"
          onReject={() => decisions.startReject(d)}
          approveLabel="Verify"
          onApprove={() => decisions.verify(d)}
          disabled={decisions.pendingId === d.id}
        />
      )}
    </>
  );
}

function DisputeSheet({ item: d }: SheetProps<'disputes'>) {
  const decisions = useDisputeDecisions();
  const note = useDisputeNote(decisions.approving);
  const withdraw = useWithdrawDispute();
  return (
    <>
      <SheetBody>
        {d.mine && (
          <Section>
            <MineNotice title="This is your own attendance">
              Nobody decides a dispute about themselves, the principal included. Another member of staff with staff attendance
              rights decides it.
            </MineNotice>
          </Section>
        )}
        <Section action={<QueueLink href={KINDS.disputes.href}>Open the queue</QueueLink>}>
          <Facts
            rows={[
              ['Staff member', d.staffName],
              ['Day', formatDay(d.date)],
              ['It says', `${STATUS_LABELS[d.markStatus]}${d.markSource === 'device' ? ', marked by the device' : ''}`],
              ['Asks for', STATUS_LABELS[d.requestedStatus]],
              ['Reason', d.reason],
              ['Raised', formatDateTime(d.createdAt)],
            ]}
          />
        </Section>
        {!d.mine && <Section title="Decision">{note.field}</Section>}
      </SheetBody>
      {d.mine ? (
        <MineFooter
          action={
            <Button variant="outline" disabled={withdraw.isPending} onClick={() => withdraw.mutate(d.id)}>
              Withdraw dispute
            </Button>
          }
        />
      ) : (
        <DecisionFooter
          reasonOpen={decisions.rejecting}
          reasonStep={decisions.rejectDialog}
          rejectLabel="Reject…"
          onReject={() => decisions.startReject(d)}
          approveLabel={decisions.approving ? 'Approving…' : 'Approve'}
          onApprove={() => decisions.approve(d.id, note.note)}
          disabled={decisions.approving || !note.ok}
        />
      )}
    </>
  );
}

/** The sheet's body and footer for one row. Keyed by the row, so each request starts fresh. */
export function KindSheet({ row, onDecided }: { row: Row; onDecided: () => void }) {
  switch (row.kind) {
    case 'claims':
      return <ClaimSheet item={row.item} onDecided={onDecided} />;
    case 'handovers':
      return <HandoverSheet item={row.item} onDecided={onDecided} />;
    case 'expenses':
      return <ExpenseSheet item={row.item} onDecided={onDecided} />;
    case 'concessions':
      return <ConcessionSheet item={row.item} onDecided={onDecided} />;
    case 'leave':
      return <LeaveSheet item={row.item} onDecided={onDecided} />;
    case 'results':
      return <ResultSheetSheet item={row.item} onDecided={onDecided} />;
    case 'corrections':
      return <CorrectionSheet item={row.item} onDecided={onDecided} />;
    case 'documents':
      return <DocumentSheet item={row.item} onDecided={onDecided} />;
    case 'disputes':
      return <DisputeSheet item={row.item} onDecided={onDecided} />;
  }
}
