'use client';

import {
  addDaysTo,
  ApiError,
  Capability,
  ErrorCode,
  newIdempotencyKey,
  TIMETABLE_ROOM_MAX,
} from '@asms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/app-shell';
import { BackLink, NoPermissionState, QueryStates, StateCard } from '@/components/page-states';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UnsavedDot, useSaveBar } from '@/components/save-bar';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { OPTIONS_LIMIT, unwrap } from '@/lib/api/client';
import { academics, type ClassSubjectDto } from '@/lib/api/school-academics-contract';
import { timetableApi, type SectionTimetableDto } from '@/lib/api/school-timetable-contract';
import { formatDay, todayInSchool } from '@/lib/format';
import { useCapabilities } from '@/lib/school-session';
import { cn } from '@/lib/utils';
import { academicsKeys } from '../../../../academics/_lib/academics-ui';
import { WEEKDAY_LABELS, WEEKDAY_ORDER } from '../../../../settings/_lib/settings-ui';
import {
  cellKey,
  cellProblems,
  draftFromSlots,
  EMPTY_CELL,
  serverProblems,
  slotsFromDraft,
  type CellDraft,
  type CellProblems,
  type Draft,
  type OtherCell,
} from '../../../_lib/timetable-draft';
import {
  periodsOf,
  timetableErrorMessage,
  timetableKeys,
  useActiveStaff,
  weekHref,
  type StaffOption,
} from '../../../_lib/timetable-ui';

// contracts/slice-37.md §2.2, §7: the week-grid editor. Weekday × period cells, each with a
// subject of the class, a teacher and an optional room, prefilled from the version live today.
// Clashes are highlighted as the draft changes, by the shared `timetableClashes` against the
// other sections' timetables on the start date (GET /timetable/grid, one call per weekday); the
// API checks again and a refusal is shown on the cells it names. Saving creates a new version
// from the start date (one Idempotency-Key per opening of the editor).

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function TimetableEditor({ sectionId }: { sectionId: string }) {
  const { can } = useCapabilities();
  const today = todayInSchool();
  const week = useQuery({
    queryKey: timetableKeys.week(sectionId, today),
    queryFn: () =>
      unwrap(
        timetableApi.GET('/api/v1/sections/{id}/timetable', { params: { path: { id: sectionId }, query: { date: today } } }),
      ),
  });
  const liveVersionId = week.data?.days.find((d) => d.date === today)?.versionId ?? null;
  const live = useQuery({
    queryKey: timetableKeys.version(liveVersionId ?? ''),
    queryFn: () =>
      unwrap(timetableApi.GET('/api/v1/timetable-versions/{id}', { params: { path: { id: liveVersionId! } } })),
    enabled: liveVersionId !== null,
  });
  const classId = week.data?.section.classId ?? '';
  const subjects = useQuery({
    queryKey: [...academicsKeys.classSubjects(classId), { limit: OPTIONS_LIMIT, sort: 'sortOrder' }],
    queryFn: () =>
      unwrap(
        academics.GET('/api/v1/classes/{id}/subjects', {
          params: { path: { id: classId }, query: { limit: OPTIONS_LIMIT, sort: 'sortOrder' } },
        }),
      ),
    enabled: classId !== '',
  });
  const staff = useActiveStaff();

  const title = week.data ? `Edit timetable · ${week.data.section.className} ${week.data.section.name}` : 'Edit timetable';
  // One combined state for everything the form needs before it can be shown.
  const ready = {
    data:
      week.data && subjects.data && staff.data && (liveVersionId === null || live.data)
        ? { week: week.data, subjects: subjects.data.data, staff: staff.data }
        : undefined,
    isPending: week.isPending || (classId !== '' && subjects.isPending) || staff.isPending || (liveVersionId !== null && live.isPending),
    error: week.error ?? subjects.error ?? staff.error ?? live.error,
    refetch: () => {
      void week.refetch();
      void subjects.refetch();
      void staff.refetch();
      if (liveVersionId !== null) void live.refetch();
    },
  };

  return (
    <>
      <BackLink href={weekHref(sectionId)}>Timetable</BackLink>
      <PageHeader title={title} description="Each change is saved as a new version that starts on the date you choose." />
      {!can(Capability.TIMETABLE_MANAGE) ? (
        <StateCard>
          <NoPermissionState description="Only someone who manages the timetable can edit it." />
        </StateCard>
      ) : (
        <QueryStates
          query={ready}
          loadingRows={10}
          notFound={{ title: 'Section not found', description: 'It may have been archived.' }}
        >
          {({ week: w, subjects: s, staff: st }) => (
            <EditorForm
              key={liveVersionId ?? 'new'}
              week={w}
              subjects={s}
              staff={st}
              initialDraft={draftFromSlots(live.data?.slots ?? [])}
              // Today, unless the live version itself started today (void it first to redo today).
              initialFrom={liveVersionId === null || (live.data?.effectiveFrom ?? today) < today ? today : addDaysTo(today, 1)}
              liveFrom={live.data?.effectiveFrom ?? null}
            />
          )}
        </QueryStates>
      )}
    </>
  );
}

/** The other sections' slots on `date`, every weekday, and the school's weekly-off days. */
function useOthers(yearId: string, sectionId: string, date: string) {
  return useQuery({
    queryKey: timetableKeys.others(yearId, date),
    queryFn: async () => {
      const grids = await Promise.all(
        [0, 1, 2, 3, 4, 5, 6].map((weekday) =>
          unwrap(timetableApi.GET('/api/v1/timetable/grid', { params: { query: { academicYearId: yearId, date, weekday } } })),
        ),
      );
      return {
        weeklyOffDays: grids[0]!.weeklyOffDays,
        sections: grids.flatMap((g) => g.sections),
      };
    },
    select: (data) => ({
      weeklyOffDays: data.weeklyOffDays,
      others: data.sections
        .filter((s) => s.sectionId !== sectionId)
        .flatMap((s) =>
          s.cells.map(
            (c): OtherCell => ({
              id: c.id,
              sectionId: s.sectionId,
              weekday: c.weekday,
              period: c.period,
              staffId: c.staffId,
              room: c.room,
              label: `${s.className} ${s.sectionName}`,
            }),
          ),
        ),
    }),
    enabled: DATE.test(date),
  });
}

function EditorForm({
  week,
  subjects,
  staff,
  initialDraft,
  initialFrom,
  liveFrom,
}: {
  week: SectionTimetableDto;
  subjects: ClassSubjectDto[];
  staff: StaffOption[];
  initialDraft: Draft;
  initialFrom: string;
  liveFrom: string | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const today = todayInSchool();
  const sectionId = week.section.id;
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [effectiveFrom, setEffectiveFrom] = useState(initialFrom);
  const [serverIssues, setServerIssues] = useState<CellProblems | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const others = useOthers(week.section.academicYearId, sectionId, effectiveFrom);
  const weeklyOffDays = useMemo(() => others.data?.weeklyOffDays ?? [], [others.data]);
  const problems = useMemo(
    () => cellProblems(draft, { periodsPerDay: week.periodsPerDay, weeklyOffDays, others: others.data?.others ?? [] }),
    [draft, week.periodsPerDay, weeklyOffDays, others.data],
  );
  const submitted = useMemo(() => slotsFromDraft(draft), [draft]);
  const dateValid = DATE.test(effectiveFrom) && effectiveFrom >= today;
  const problemCount = Object.keys(problems).length;
  const days = WEEKDAY_ORDER.filter(
    (w) => !weeklyOffDays.includes(w) || Object.keys(draft).some((k) => k.startsWith(`${w}:`)),
  );

  const save = useMutation({
    mutationFn: () =>
      unwrap(
        timetableApi.POST('/api/v1/sections/{id}/timetable-versions', {
          params: { path: { id: sectionId }, header: { 'Idempotency-Key': idempotencyKey } },
          body: { effectiveFrom, slots: submitted.slots },
        }),
      ),
    onSuccess: (version) => {
      toast.success(`Timetable saved. It applies from ${formatDay(version.effectiveFrom)}.`);
      void queryClient.invalidateQueries({ queryKey: timetableKeys.all });
      router.push(weekHref(sectionId));
    },
    onError: (error) => {
      // A refused body will change before the next try: it gets a new key.
      if (error instanceof ApiError && error.status < 500) setIdempotencyKey(newIdempotencyKey());
      if (error instanceof ApiError && error.code === ErrorCode.IDEMPOTENCY_KEY_REUSED) {
        setRefusal('Something changed while saving. Try again.');
        return;
      }
      setServerIssues(serverProblems(error, submitted));
      setRefusal(timetableErrorMessage(error));
    },
  });

  const update = (key: string, change: Partial<CellDraft>) => {
    setDraft((current) => {
      const next = { ...(current[key] ?? EMPTY_CELL), ...change };
      const copy = { ...current };
      if (next.classSubjectId === '' && next.staffId === '' && next.room === '') delete copy[key];
      else copy[key] = next;
      return copy;
    });
    setServerIssues(null);
  };

  const isChanged = (key: string) => {
    const a = draft[key] ?? EMPTY_CELL;
    const b = initialDraft[key] ?? EMPTY_CELL;
    return a.classSubjectId !== b.classSubjectId || a.staffId !== b.staffId || a.room !== b.room;
  };
  const changedCount = [...new Set([...Object.keys(draft), ...Object.keys(initialDraft)])].filter(isChanged).length;

  // The editor is a draft of a new version until it is saved, so the save bar stands while it is
  // open; Discard drops the edits, or leaves for the week when there are none.
  useSaveBar({
    detail:
      changedCount > 0
        ? `${changedCount} ${changedCount === 1 ? 'period' : 'periods'} changed`
        : dateValid
          ? `a new version from ${formatDay(effectiveFrom)}`
          : 'a new version',
    saveLabel: 'Save timetable',
    saving: save.isPending,
    saveDisabled: problemCount > 0 || submitted.slots.length === 0 || !dateValid,
    onSave: () => {
      setRefusal(null);
      save.mutate();
    },
    onDiscard: () => {
      if (changedCount === 0 && effectiveFrom === initialFrom) {
        router.push(weekHref(sectionId));
        return;
      }
      setDraft(initialDraft);
      setEffectiveFrom(initialFrom);
      setServerIssues(null);
      setRefusal(null);
    },
  });

  const summary = [
    { label: 'Lessons a week', value: submitted.slots.length },
    { label: 'Periods a day', value: week.periodsPerDay },
    { label: 'Changed', value: changedCount },
    { label: 'Need attention', value: problemCount },
  ];

  const dateId = useId();
  return (
    <div className="grid gap-4">
      <Card className="gap-0 py-0">
        <dl className="grid grid-cols-2 sm:grid-cols-4" data-testid="editor.summary">
          {summary.map((item) => (
            <div key={item.label} className="border-border-secondary px-4 py-3 not-first:border-l max-sm:nth-3:border-l-0">
              <dt className="text-xs text-text-secondary">{item.label}</dt>
              <dd className={cn('mt-0.5 text-base font-semibold tabular-nums', item.label === 'Need attention' && item.value > 0 && 'text-critical-text')}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      {!dateValid && <p className="text-sm text-destructive">The start date must be today or later.</p>}
      {others.error && (
        <Alert>
          <AlertDescription>
            The other sections’ timetables could not be loaded, so clashes with them are checked only when you save.
          </AlertDescription>
        </Alert>
      )}
      {refusal && (
        <Alert variant="critical">
          <AlertDescription data-testid="editor.refusal">{refusal}</AlertDescription>
        </Alert>
      )}
      <Card className="gap-0 overflow-x-auto py-0">
        <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-secondary px-3 py-1.5">
          <div className="flex items-center gap-2">
            <Label htmlFor={dateId} className="text-text-secondary">
              Starts on
            </Label>
            <Input
              id={dateId}
              type="date"
              className="h-7 w-40 text-sm"
              min={today}
              value={effectiveFrom}
              aria-invalid={!dateValid || undefined}
              onChange={(e) => {
                setEffectiveFrom(e.target.value);
                setServerIssues(null);
              }}
            />
          </div>
          <p className="text-xs text-text-secondary">
            {liveFrom
              ? `Prefilled from the timetable in use since ${formatDay(liveFrom)}; it ends the day before the new one starts.`
              : 'This section has no timetable in use today.'}
          </p>
          <span className="ml-auto text-sm text-text-secondary" aria-live="polite">
            {others.isFetching
              ? 'Checking the other sections…'
              : problemCount > 0
                ? `${problemCount} ${problemCount === 1 ? 'period needs' : 'periods need'} attention.`
                : `${submitted.slots.length} ${submitted.slots.length === 1 ? 'lesson' : 'lessons'} a week.`}
          </span>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16">Period</TableHead>
              {days.map((w) => (
                <TableHead key={w} className="min-w-44">
                  {WEEKDAY_LABELS[w]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {periodsOf(week.periodsPerDay).map((period) => (
              <TableRow key={period} className="hover:bg-transparent">
                <TableCell className="align-top font-semibold tabular-nums">{period}</TableCell>
                {days.map((w) => {
                  const key = cellKey(w, period);
                  return (
                    <TableCell key={w} className="p-1.5 align-top">
                      <EditorCell
                        weekday={w}
                        period={period}
                        cell={draft[key] ?? EMPTY_CELL}
                        changed={isChanged(key)}
                        problems={[...(problems[key] ?? []), ...(serverIssues?.[key] ?? [])]}
                        subjects={subjects}
                        staff={staff}
                        onChange={(change) => update(key, change)}
                      />
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function EditorCell({
  weekday,
  period,
  cell,
  changed,
  problems,
  subjects,
  staff,
  onChange,
}: {
  weekday: number;
  period: number;
  cell: CellDraft;
  changed: boolean;
  problems: string[];
  subjects: ClassSubjectDto[];
  staff: StaffOption[];
  onChange: (change: Partial<CellDraft>) => void;
}) {
  const where = `${WEEKDAY_LABELS[weekday]} period ${period}`;
  const flagged = problems.length > 0;
  const errorId = useId();
  return (
    <div
      data-testid={`editor.cell.${weekday}.${period}`}
      data-problem={flagged ? 'true' : undefined}
      data-changed={changed ? 'true' : undefined}
      className={cn(
        'relative grid gap-1 rounded-lg border border-border-secondary bg-surface p-1.5',
        flagged && 'border-critical-fill bg-critical-surface',
      )}
    >
      {changed && (
        <span className="absolute -top-1 -right-0.5 leading-none">
          <UnsavedDot />
        </span>
      )}
      <NativeSelect
        aria-label={`Subject, ${where}`}
        value={cell.classSubjectId}
        aria-invalid={flagged || undefined}
        aria-describedby={flagged ? errorId : undefined}
        onChange={(e) => onChange({ classSubjectId: e.target.value })}
      >
        <option value="">No lesson</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.subjectName}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label={`Teacher, ${where}`}
        value={cell.staffId}
        aria-invalid={flagged || undefined}
        onChange={(e) => onChange({ staffId: e.target.value })}
      >
        <option value="">Teacher</option>
        {staff.map((s) => (
          <option key={s.id} value={s.id}>
            {s.fullName}
          </option>
        ))}
      </NativeSelect>
      <Input
        aria-label={`Room, ${where}`}
        placeholder="Room (optional)"
        maxLength={TIMETABLE_ROOM_MAX}
        value={cell.room}
        onChange={(e) => onChange({ room: e.target.value })}
      />
      {flagged && (
        <ul id={errorId} className="grid gap-0.5 text-xs text-destructive">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
