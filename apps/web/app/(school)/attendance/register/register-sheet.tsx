'use client';

import { ErrorCode, type AttendanceStatus } from '@asms/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { FilterTabs } from '@/components/area-tabs';
import { RowActions } from '@/components/data-table';
import { EmptyState } from '@/components/page-states';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { unwrap } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import {
  attendanceApi,
  type RegisterViewDto,
  type RosterIncompleteDetails,
  type RosterRowDto,
  type SubmitMarkBody,
} from '@/lib/api/school-attendance-contract';
import { formatDate, formatDay, formatTime, todayInSchool } from '@/lib/format';
import { useSaveBar } from '@/components/save-bar';
import { cn } from '@/lib/utils';
import {
  AlertCell,
  MARK_STATUSES,
  STATUS_LABELS,
  StatusButtons,
  TIME_PATTERN,
  attendanceErrorMessage,
  attendanceKeys,

} from '../_lib/attendance-ui';
import { AmendmentsDialog, arrivalOf, useMarkSheet, type MarkDraft, type SavedMark } from '../_lib/mark-sheet';
import { CorrectMarkDialog, MarkHistoryDialog } from './mark-dialogs';

// The register itself (contracts/slice-11.md §4.1, §4.2, §13): one row per child, P/A/L/O by
// button or keyboard, a late arrival time and a note per row. The first save sends the whole
// roster; later saves send only what changed, and any change to a saved mark asks for a reason.

const savedOf = (row: RosterRowDto): SavedMark | null => row.mark;

// The views along the top of the sheet (attendance.png).
type View = 'all' | 'absent' | 'late' | 'on_leave' | 'changed';
const VIEW_TABS: { value: View; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'on_leave', label: 'On leave' },
  { value: 'changed', label: 'Changed' },
];

function bodyOf(enrolmentId: string, d: MarkDraft): SubmitMarkBody {
  const note = d.note.trim();
  const arrivedAt = arrivalOf(d);
  return { enrolmentId, status: d.status!, ...(note && { note }), ...(arrivedAt && { arrivedAt }) };
}

export function RegisterSheet({ view }: { view: RegisterViewDto }) {
  const queryClient = useQueryClient();
  const editable = view.canSubmit && view.amendable && view.teachingDay;
  // A single mark is corrected inside the window, or by a school-wide holder after it (§4.3).
  const mayCorrect = view.canSubmit && (view.amendable || view.callerRole === 'all');
  const [missing, setMissing] = useState<ReadonlySet<string>>(new Set());
  const [history, setHistory] = useState<RosterRowDto | null>(null);
  const [correcting, setCorrecting] = useState<string | null>(null);
  const reload = () =>
    void queryClient.invalidateQueries({ queryKey: attendanceKeys.register(view.section.id, view.date, view.period) });

  const [show, setShow] = useState<View>('all');
  const names = new Map(view.roster.map((row) => [row.enrolmentId, row.studentFullName]));
  const order = new Map(view.roster.map((row, index) => [row.enrolmentId, index]));
  const sheet = useMarkSheet({
    idKey: 'enrolmentId',
    rowCount: view.roster.length,
    nameOf: (id) => names.get(id) ?? 'A child',
    // The first save sends the whole roster; later saves only what changed: both are the rows
    // that differ from what is saved, sent in roster order.
    submit: (changed, reason) =>
      unwrap(
        attendanceApi.POST('/api/v1/sections/{id}/submit-register', {
          params: { path: { id: view.section.id } },
          body: {
            date: view.date,
            period: view.period,
            ...(reason && { reason }),
            marks: [...changed]
              .sort((a, b) => order.get(a.id)! - order.get(b.id)!)
              .map((c) => bodyOf(c.id, c.draft)),
          },
        }),
      ),
    onSaved: (result) => {
      const { summary } = result;
      toast.success(
        `${result.created ? 'Register saved' : 'Changes saved'}: ${summary.present} present, ${summary.absent} absent, ${summary.late} late, ${summary.onLeave} on leave.`,
      );
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
    onRefused: (error) => {
      if (error instanceof ApiError && error.code === ErrorCode.ROSTER_INCOMPLETE) {
        setMissing(new Set((error.details as Partial<RosterIncompleteDetails> | null)?.missing ?? []));
        // The roster changed since it was loaded (an admission this morning): show the new one.
        reload();
      }
    },
    // Dropping the server's list means taking its marks: reload them.
    onRaceDropped: reload,
  });

  const draftFor = (row: RosterRowDto) => sheet.draftFor(row.enrolmentId, savedOf(row));
  const shown = view.roster.filter((row) => {
    if (show === 'all') return true;
    if (show === 'changed') return sheet.isChanged(row.enrolmentId);
    return draftFor(row).status === show;
  });
  const update = (row: RosterRowDto, patch: Partial<MarkDraft>) => {
    sheet.update(row.enrolmentId, row.studentFullName, savedOf(row), patch);
    if (patch.status) setMissing((m) => (m.has(row.enrolmentId) ? new Set([...m].filter((id) => id !== row.enrolmentId)) : m));
  };

  const firstSubmit = view.register === null;
  const changedCount = sheet.changed.length;
  const unmarked = view.roster.filter((row) => row.onRoster && draftFor(row).status === null);
  const badTime = view.roster.find((row) => {
    const t = arrivalOf(draftFor(row));
    return t !== '' && !TIME_PATTERN.test(t);
  });

  const save = () => {
    sheet.reset();
    if (firstSubmit && unmarked.length > 0) {
      setMissing(new Set(unmarked.map((row) => row.enrolmentId)));
      return;
    }
    sheet.save();
  };

  /** Every child still unmarked becomes present; nobody is left missing. */
  const markRestPresent = () => {
    for (const row of unmarked) update(row, { status: 'present' });
    setMissing(new Set());
  };

  // Unsaved marks replace the top bar with "Unsaved changes · Discard · Save" (attendance.png).
  const marked = view.roster.filter((row) => draftFor(row).status !== null).length;
  useSaveBar(
    editable && changedCount > 0
      ? {
          detail: firstSubmit
            ? `${marked} of ${view.roster.length} marked`
            : `${changedCount} ${changedCount === 1 ? 'mark' : 'marks'} changed`,
          saveLabel: firstSubmit ? 'Save register' : `Save changes (${changedCount})`,
          saving: sheet.pending,
          saveDisabled: badTime !== undefined,
          onSave: save,
          onDiscard: () => {
            sheet.clear();
            sheet.reset();
            setMissing(new Set());
          },
        }
      : null,
  );

  const counts = { present: 0, absent: 0, late: 0, on_leave: 0 } as Record<AttendanceStatus, number>;
  for (const row of view.roster) {
    const s = draftFor(row).status;
    if (s) counts[s] += 1;
  }
  const correctingRow = view.roster.find((row) => row.enrolmentId === correcting) ?? null;

  if (view.roster.length === 0) {
    return (
      <div className="rounded-xl bg-card shadow-card">
        <EmptyState title="No children on this register" description="Nobody was on roll in this section on this date." />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <RegisterStatus view={view} />
      <Card className="gap-0 py-0">
        <dl className="grid grid-cols-2 sm:grid-cols-4" data-testid="register-counts">
          {MARK_STATUSES.map((status) => (
            <div key={status} className="border-border-secondary px-4 py-3 not-first:border-l max-sm:nth-3:border-l-0">
              <dt className="text-xs text-text-secondary">{STATUS_LABELS[status]}</dt>
              <dd className="mt-0.5 text-base font-semibold tabular-nums">
                {counts[status]}
                {status === 'present' && <span className="font-normal text-text-secondary"> of {view.roster.length}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      {missing.size > 0 && (
        <Alert variant="critical" role="alert">
          <AlertDescription>
            {missing.size} child{missing.size === 1 ? ' is' : 'ren are'} not marked. Mark every child before saving the register
            for the first time.
          </AlertDescription>
        </Alert>
      )}
      {sheet.error && (
        <Alert variant="critical" role="alert">
          <AlertDescription>{attendanceErrorMessage(sheet.error)}</AlertDescription>
        </Alert>
      )}
      {badTime && (
        <p className="text-sm text-destructive" role="alert">
          Enter the arrival time of {badTime.studentFullName} as HH:MM.
        </p>
      )}

      <Card className="gap-0 overflow-x-auto py-0">
        <div className="flex min-h-11 flex-wrap items-center gap-2 border-b border-border-secondary px-2 py-1.5">
          <FilterTabs label="Show" tabs={VIEW_TABS} value={show} onChange={setShow} />
          <div className="ml-auto flex items-center gap-3">
            {editable && (
              <p className="hidden text-xs text-text-secondary lg:block" id="register-keys">
                ↑ ↓ move between children; P, A, L or O marks and moves on.
              </p>
            )}
            {editable && unmarked.length > 0 && (
              <Button variant="outline" onClick={markRestPresent}>
                Mark the rest present
              </Button>
            )}
          </div>
        </div>
        <Table aria-describedby={editable ? 'register-keys' : undefined}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-14">Roll</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Today</TableHead>
              <TableHead>Arrived</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Family told</TableHead>
              <TableHead className="w-10 px-2">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((row, index) => {
              const d = draftFor(row);
              const dirty = sheet.isChanged(row.enrolmentId);
              return (
                <TableRow
                  key={row.enrolmentId}
                  {...sheet.rowProps(index, editable ? (status) => update(row, { status }) : null)}
                  data-enrolment={row.enrolmentId}
                  aria-label={`${row.studentFullName}, ${d.status ? STATUS_LABELS[d.status] : 'not marked'}`}
                  aria-keyshortcuts={editable ? 'P A L O ArrowUp ArrowDown' : undefined}
                  className={cn(
                    'focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus',
                    missing.has(row.enrolmentId) && 'bg-critical-surface',
                  )}
                >
                  <TableCell className="text-text-secondary tabular-nums">{row.rollNo ?? '—'}</TableCell>
                  <TableCell>
                    <span className="font-semibold">{row.studentFullName}</span>
                    {dirty && (
                      <span className="ml-1.5 inline-block size-1.5 rounded-full bg-text-link align-middle" title="Not saved yet">
                        <span className="sr-only">, not saved yet</span>
                      </span>
                    )}
                    {!row.onRoster && (
                      <Badge variant="outline" className="ml-2" title="Marked here before moving or leaving">
                        No longer in this section
                      </Badge>
                    )}
                    {row.mark?.amended && (
                      <Badge variant="ghost" className="ml-2">
                        Amended
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusButtons
                      value={d.status}
                      label={row.studentFullName}
                      inRow
                      disabled={!editable}
                      onChange={(status) => update(row, { status })}
                    />
                  </TableCell>
                  <TableCell>
                    {d.status === 'late' ? (
                      <Input
                        type="time"
                        aria-label={`Arrival time of ${row.studentFullName}`}
                        className="h-7 w-28 text-sm"
                        value={d.arrivedAt}
                        disabled={!editable}
                        aria-invalid={d.arrivedAt && !TIME_PATTERN.test(d.arrivedAt) ? true : undefined}
                        onChange={(event) => update(row, { arrivedAt: event.target.value })}
                      />
                    ) : (
                      <span className="text-text-secondary">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Input
                      aria-label={`Note for ${row.studentFullName}`}
                      className="h-7 min-w-36 text-sm"
                      maxLength={200}
                      placeholder={d.status && d.status !== 'present' ? 'Reason (optional)' : undefined}
                      value={d.note}
                      disabled={!editable || d.status === null}
                      onChange={(event) => update(row, { note: event.target.value })}
                    />
                  </TableCell>
                  <TableCell>
                    <AlertCell alert={row.alert} />
                  </TableCell>
                  <TableCell className="px-2">
                    {row.mark && (
                      <RowActions
                        label={row.studentFullName}
                        actions={[
                          { label: 'Mark history', onSelect: () => setHistory(row) },
                          ...(mayCorrect ? [{ label: 'Correct this mark', onSelect: () => setCorrecting(row.enrolmentId) }] : []),
                        ]}
                      />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {shown.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="py-6 text-center text-text-secondary">
                  Nobody in this view.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <AmendmentsDialog
        dialog={sheet.dialog}
        raceDescription="Someone saved this register after you opened it. Saving yours changes these marks, so a reason is needed. Cancel to keep theirs."
        unmarked="not marked"
      />
      <MarkHistoryDialog row={history} onClose={() => setHistory(null)} />
      <CorrectMarkDialog view={view} row={correctingRow} onClose={() => setCorrecting(null)} />
    </div>
  );
}

/** Who recorded the register and when; why it is read-only when it is (contract §13). */
function RegisterStatus({ view }: { view: RegisterViewDto }) {
  const today = todayInSchool();
  const register = view.register;
  const when = (iso: string) => {
    const day = formatDate(iso);
    return day === formatDay(view.date) ? `at ${formatTime(iso)}` : `on ${day} at ${formatTime(iso)}`;
  };
  const readOnly = !view.canSubmit
    ? 'You can read this register but not change it.'
    : !view.teachingDay
      ? register
        ? 'This day was declared a holiday after the register was taken. It no longer counts; a single mark can still be corrected.'
        : 'This is not a teaching day, so there is no register to take.'
      : !view.amendable
        ? `The amendment window has closed for ${formatDay(view.date)}. Ask the principal to make changes.`
        : null;
  return (
    <div className="grid gap-3">
      <p className="text-sm" data-testid="register-recorded">
        {register ? (
          <>
            Recorded by <span className="font-medium">{register.submittedByName ?? 'unknown'}</span> {when(register.submittedAt)}
            {register.lastAmendedByName && register.lastAmendedAt && (
              <>
                {' '}
                · amended by <span className="font-medium">{register.lastAmendedByName}</span> {when(register.lastAmendedAt)}
              </>
            )}
          </>
        ) : (
          <span className="text-muted-foreground">
            Not recorded yet{view.date === today ? ' today' : ''}. Every child must be marked the first time it is saved.
          </span>
        )}
      </p>
      {readOnly && (
        <Alert data-testid="register-read-only">
          <AlertTitle>Read only</AlertTitle>
          <AlertDescription>{readOnly}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
