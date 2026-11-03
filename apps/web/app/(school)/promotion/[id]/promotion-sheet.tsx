'use client';

import { formatPercentLabel, newIdempotencyKey, PROMOTION_OUTCOMES } from '@asms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/app-shell';
import { BackLink, QueryStates } from '@/components/page-states';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UnsavedDot, useSaveBar } from '@/components/save-bar';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect } from '@/components/ui/native-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { unwrap } from '@/lib/api/client';
import {
  promotionApi,
  type PromotionDecisionDto,
  type PromotionDecisionInput,
  type PromotionOutcome,
  type PromotionSheetDetailDto,
} from '@/lib/api/school-promotion-contract';
import { formatDateTime } from '@/lib/format';
import { useIsPrincipal } from '../../fees/_lib/fees-ui';
import { useYearSections } from '../../academics/_lib/options';
import { OUTCOME_LABELS, promotionErrorMessage, promotionKeys } from '../_lib/promotion-ui';

// contracts/slice-35.md §2-§4: one section's promotion sheet. Each student's result, the
// proposal and the decision; an override needs a reason; promote and detain name the class and
// section of the target year; arrears are flagged, never blocking. Apply moves everyone at once.

interface Edit {
  decision: PromotionOutcome | '';
  reason: string;
  targetClassId: string;
  targetSectionId: string;
}

const MOVES: readonly PromotionOutcome[] = ['promote', 'detain'];

const editOf = (r: PromotionDecisionDto): Edit => ({
  decision: r.decision ?? '',
  reason: r.reason ?? '',
  targetClassId: r.targetClassId ?? '',
  targetSectionId: r.targetSectionId ?? '',
});

const changed = (r: PromotionDecisionDto, e: Edit): boolean => {
  const base = editOf(r);
  return (
    e.decision !== base.decision ||
    e.reason.trim() !== base.reason ||
    e.targetClassId !== base.targetClassId ||
    e.targetSectionId !== base.targetSectionId
  );
};

export function PromotionSheet({ id }: { id: string }) {
  const sheet = useQuery({
    queryKey: promotionKeys.sheet(id),
    queryFn: () => unwrap(promotionApi.GET('/api/v1/promotion-sheets/{id}', { params: { path: { id } } })),
  });
  return (
    <>
      <BackLink href="/promotion">Promotion</BackLink>
      <QueryStates query={sheet} loadingRows={8}>
        {(data) => <SheetBody key={data.updatedAt + data.decisions.map((d) => d.decision).join()} sheet={data} />}
      </QueryStates>
    </>
  );
}

function SheetBody({ sheet }: { sheet: PromotionSheetDetailDto }) {
  const queryClient = useQueryClient();
  const isPrincipal = useIsPrincipal();
  const open = sheet.status === 'open';
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [applying, setApplying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  // R295: only a final class completes; elsewhere the choice is not offered.
  const outcomes = PROMOTION_OUTCOMES.filter((o) => o !== 'complete' || sheet.classIsFinal);
  const [applyKey, setApplyKey] = useState(newIdempotencyKey);
  const targets = useYearSections(sheet.targetYearId, { enabled: open });

  const edit = (r: PromotionDecisionDto): Edit => edits[r.enrolmentId] ?? editOf(r);
  const setEdit = (r: PromotionDecisionDto, patch: Partial<Edit>) =>
    setEdits((all) => ({ ...all, [r.enrolmentId]: { ...edit(r), ...patch } }));
  const pending = sheet.decisions.filter((r) => edits[r.enrolmentId] && changed(r, edit(r)));

  const refresh = () => void queryClient.invalidateQueries({ queryKey: promotionKeys.all });
  const save = useMutation({
    mutationFn: () =>
      unwrap(
        promotionApi.PATCH('/api/v1/promotion-sheets/{id}', {
          params: { path: { id: sheet.id } },
          body: {
            decisions: pending.map((r): PromotionDecisionInput => {
              const e = edit(r);
              const moves = MOVES.includes(e.decision as PromotionOutcome);
              return {
                enrolmentId: r.enrolmentId,
                decision: e.decision as PromotionOutcome,
                ...(e.reason.trim() ? { reason: e.reason.trim() } : {}),
                ...(moves && e.targetClassId ? { targetClassId: e.targetClassId } : {}),
                ...(moves && e.targetSectionId ? { targetSectionId: e.targetSectionId } : {}),
              };
            }),
          },
        }),
      ),
    onSuccess: () => {
      toast.success('Decisions saved.');
      setEdits({});
      refresh();
    },
  });
  const cancel = useMutation({
    mutationFn: () =>
      unwrap(
        promotionApi.POST('/api/v1/promotion-sheets/{id}/cancel', {
          params: { path: { id: sheet.id } },
          body: { reason: cancelReason.trim() },
        }),
      ),
    onSuccess: () => {
      toast.success('Promotion sheet cancelled.');
      setCancelling(false);
      refresh();
    },
  });
  const apply = useMutation({
    mutationFn: () =>
      unwrap(
        promotionApi.POST('/api/v1/promotion-sheets/{id}/apply', {
          params: { path: { id: sheet.id }, header: { 'Idempotency-Key': applyKey } },
        }),
      ),
    onSuccess: () => {
      toast.success(`${sheet.className} ${sheet.sectionName} is promoted into ${sheet.targetYearName}.`);
      setApplying(false);
      refresh();
    },
  });

  // Unsaved decisions replace the top bar with "Unsaved changes · Discard · Save changes (n)".
  useSaveBar(
    open && pending.length > 0
      ? {
          detail: `${pending.length} ${pending.length === 1 ? 'decision' : 'decisions'} changed`,
          saveLabel: `Save changes (${pending.length})`,
          saving: save.isPending,
          onSave: () => save.mutate(),
          onDiscard: () => {
            setEdits({});
            save.reset();
          },
        }
      : null,
  );

  // The summary strip counts the decisions as they stand, unsaved ones included.
  const tally = { promote: 0, detain: 0, complete: 0, not_continuing: 0, undecided: 0 };
  for (const r of sheet.decisions) {
    const d = edit(r).decision;
    if (d) tally[d] += 1;
    else if (r.enrolmentStatus === 'active') tally.undecided += 1;
  }
  const summary = [
    { label: 'Promoted', value: tally.promote },
    { label: 'Detained', value: tally.detain },
    ...(sheet.classIsFinal ? [{ label: 'Completing', value: tally.complete }] : []),
    { label: 'Leaving', value: tally.not_continuing },
    { label: 'Undecided', value: tally.undecided },
  ];

  return (
    <>
      <PageHeader
        title={`Promotion · ${sheet.className} ${sheet.sectionName}`}
        description={`${sheet.academicYearName} into ${sheet.targetYearName} · opened by ${sheet.openedByName} ${formatDateTime(sheet.openedAt)}`}
        actions={
          open && (
            <>
              {isPrincipal && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    cancel.reset();
                    setCancelReason('');
                    setCancelling(true);
                  }}
                >
                  Cancel sheet…
                </Button>
              )}
              <Button
                disabled={pending.length > 0 || sheet.undecided > 0}
                onClick={() => {
                  apply.reset();
                  setApplyKey(newIdempotencyKey());
                  setApplying(true);
                }}
              >
                Apply…
              </Button>
            </>
          )
        }
      />
      {sheet.status === 'applied' && (
        <Alert className="mb-4">
          <AlertTitle>Applied {sheet.appliedAt ? formatDateTime(sheet.appliedAt) : ''}</AlertTitle>
          <AlertDescription>
            The students below were moved by {sheet.appliedByName}. The sheet can no longer change.
          </AlertDescription>
        </Alert>
      )}
      {sheet.status === 'cancelled' && (
        <Alert className="mb-4">
          <AlertTitle>Cancelled</AlertTitle>
          <AlertDescription>
            Nobody was moved. The decisions below are kept for the record; the section can open a new sheet.
          </AlertDescription>
        </Alert>
      )}
      {open && !sheet.targetYearHasClasses && (
        <Alert className="mb-4">
          <AlertTitle>{sheet.targetYearName} has no classes yet</AlertTitle>
          <AlertDescription>
            Create its classes and sections, and set each class&apos;s next class, before deciding promote or detain.
          </AlertDescription>
        </Alert>
      )}
      <Card className="mb-4 gap-0 py-0">
        <dl className="grid grid-cols-2 sm:grid-flow-col sm:grid-cols-none" data-testid="promotion-summary">
          {summary.map((item) => (
            <div key={item.label} className="border-border-secondary px-4 py-3 not-first:border-l max-sm:odd:border-l-0">
              <dt className="text-xs text-text-secondary">{item.label}</dt>
              <dd className="mt-0.5 text-base font-semibold tabular-nums">
                {item.value}
                {item.label === 'Promoted' && (
                  <span className="font-normal text-text-secondary"> of {sheet.decisions.length}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      {save.error && (
        <Alert variant="critical" className="mb-4">
          <AlertDescription>{promotionErrorMessage(save.error)}</AlertDescription>
        </Alert>
      )}
      <Card className="gap-0 overflow-x-auto py-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Student</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Proposed</TableHead>
              <TableHead>Decision</TableHead>
              <TableHead>Into</TableHead>
              <TableHead>Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sheet.decisions.map((r) => {
              const e = edit(r);
              const moves = MOVES.includes(e.decision as PromotionOutcome);
              const klass = (targets.data ?? []).find((c) => c.id === e.targetClassId);
              const needsReason = e.decision !== '' && e.decision !== (r.proposed ?? '');
              const rowOpen = open && r.enrolmentStatus === 'active';
              const dirty = pending.includes(r);
              return (
                <TableRow key={r.id}>
                  <TableCell>
                    <div>
                      <span className="font-semibold">{r.studentName}</span>
                      {dirty && <UnsavedDot />}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {r.admissionNo}
                      {r.rollNo !== null && ` · Roll ${r.rollNo}`}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {r.studentStatus === 'suspended' && <Badge variant="outline">Suspended</Badge>}
                      {r.arrearsFlag && <Badge variant="destructive">Fees owed</Badge>}
                      {r.resultSuperseded && <Badge variant="destructive">Result corrected: decide again</Badge>}
                      {r.revisedAfterApply && <Badge variant="outline">Result revised after apply</Badge>}
                      {r.skipped && <Badge variant="outline">Skipped (left before apply)</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {r.percentBp === null ? (
                      <span className="text-muted-foreground">{r.resultId ? 'Not assessed' : 'No result'}</span>
                    ) : (
                      <>
                        {formatPercentLabel(r.percentBp)} · {r.grade}{' '}
                        <span className={r.passed ? 'text-muted-foreground' : 'text-destructive'}>
                          {r.passed ? 'Passed' : 'Failed'}
                        </span>
                      </>
                    )}
                  </TableCell>
                  <TableCell>{r.proposed ? OUTCOME_LABELS[r.proposed] : '—'}</TableCell>
                  <TableCell>
                    {rowOpen ? (
                      <NativeSelect
                        aria-label={`Decision for ${r.studentName}`}
                        value={e.decision}
                        onChange={(ev) =>
                          // A new decision starts from its own default class and section (the
                          // server recomputes them); the old target belonged to the old decision.
                          setEdit(r, {
                            decision: ev.target.value as PromotionOutcome | '',
                            targetClassId: '',
                            targetSectionId: '',
                          })
                        }
                      >
                        <option value="" disabled>
                          Choose…
                        </option>
                        {outcomes.map((o) => (
                          <option key={o} value={o}>
                            {OUTCOME_LABELS[o]}
                          </option>
                        ))}
                      </NativeSelect>
                    ) : r.decision ? (
                      OUTCOME_LABELS[r.decision]
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    {rowOpen && moves ? (
                      <div className="flex gap-2">
                        <NativeSelect
                          aria-label={`Class for ${r.studentName}`}
                          value={e.targetClassId}
                          onChange={(ev) => setEdit(r, { targetClassId: ev.target.value, targetSectionId: '' })}
                        >
                          <option value="">Default class</option>
                          {(targets.data ?? []).map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </NativeSelect>
                        <NativeSelect
                          aria-label={`Section for ${r.studentName}`}
                          value={e.targetSectionId}
                          onChange={(ev) => setEdit(r, { targetSectionId: ev.target.value })}
                        >
                          <option value="">Default section</option>
                          {(klass?.sections ?? []).map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </NativeSelect>
                      </div>
                    ) : r.targetClassName ? (
                      `${r.targetClassName} ${r.targetSectionName ?? ''}`
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="min-w-56">
                    {rowOpen ? (
                      <Input
                        aria-label={`Reason for ${r.studentName}`}
                        value={e.reason}
                        maxLength={500}
                        placeholder={needsReason ? 'Required: why differ from the proposal' : 'Optional'}
                        onChange={(ev) => setEdit(r, { reason: ev.target.value })}
                      />
                    ) : (
                      (r.reason ?? '—')
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <Dialog open={cancelling} onOpenChange={(next) => (next || cancel.isPending ? undefined : setCancelling(false))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this promotion sheet?</DialogTitle>
            <DialogDescription>
              Nobody is moved. The sheet and its decisions are kept for the record, and {sheet.className}{' '}
              {sheet.sectionName} can open a new sheet.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            aria-label="Reason for cancelling"
            value={cancelReason}
            maxLength={500}
            placeholder="Why is the sheet cancelled?"
            onChange={(ev) => setCancelReason(ev.target.value)}
          />
          {cancel.error && (
            <Alert variant="destructive">
              <AlertDescription>{promotionErrorMessage(cancel.error)}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(false)} disabled={cancel.isPending}>
              Keep the sheet
            </Button>
            <Button
              variant="destructive"
              onClick={() => cancel.mutate()}
              disabled={cancel.isPending || cancelReason.trim().length < 3}
            >
              {cancel.isPending ? 'Cancelling…' : 'Cancel sheet'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={applying} onOpenChange={(next) => (next || apply.isPending ? undefined : setApplying(false))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply the promotion sheet?</DialogTitle>
            <DialogDescription>
              Each enrolment of {sheet.academicYearName} closes on the year&apos;s last day; promoted and detained
              students start in {sheet.targetYearName} without a roll number; completed students become alumni; students
              not continuing are withdrawn. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {apply.error && (
            <Alert variant="destructive">
              <AlertDescription>{promotionErrorMessage(apply.error)}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplying(false)} disabled={apply.isPending}>
              Cancel
            </Button>
            <Button onClick={() => apply.mutate()} disabled={apply.isPending}>
              {apply.isPending ? 'Applying…' : 'Apply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
