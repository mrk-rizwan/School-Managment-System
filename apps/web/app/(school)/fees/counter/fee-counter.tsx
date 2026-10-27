'use client';

import { COUNTER_PAYMENT_METHODS, ErrorCode, formatRupees, newIdempotencyKey, PAYMENT_METHOD_LABELS } from '@asms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheckIcon, PrinterIcon, SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState, ErrorState, LoadingState, QueryStates } from '@/components/page-states';
import { tabClass } from '@/components/area-tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { unwrap } from '@/lib/api/client';
import { ApiError, toastApiError } from '@/lib/api/errors';
import { guardiansApi } from '@/lib/api/school-guardians-contract';
import {
  paymentsApi,
  receiptPrintUrl,
  type CounterPaymentMethod,
  type GuardianChildDuesDto,
  type PaymentDto,
  type PaymentIntent,
  type PaymentPreviewDto,
} from '@/lib/api/school-payments-contract';
import { formatDate, todayInSchool } from '@/lib/format';
import { useDebounced } from '@/lib/hooks';
import { digitsOnly, feesKeys, formatMonth } from '../_lib/fees-ui';

/**
 * The counter (slice 20, R187-R190): find the guardian, see the family's dues grouped by academic
 * year, name the children and the amount, preview where the money goes (advances first, then the
 * oldest dues), save, print. One academic year per payment: arrears of a past year are a second
 * payment. Laid out as asms-polaris-ui fee-collect.png and fee-collect-done.png; the money still
 * goes to the oldest dues first (rule 18), so the lines are the family's dues, not choices.
 */
export function FeeCounter() {
  const [guardianId, setGuardianId] = useState<string | null>(null);
  const [done, setDone] = useState<PaymentDto | null>(null);

  if (done) {
    return (
      <Done
        payment={done}
        onSameFamily={() => setDone(null)}
        onNextFamily={() => {
          setDone(null);
          setGuardianId(null);
        }}
      />
    );
  }
  if (guardianId === null) return <GuardianSearch onPick={setGuardianId} />;
  return <FamilyDues guardianId={guardianId} onBack={() => setGuardianId(null)} onDone={setDone} />;
}

/** "Class 6 A" → "6 A": the class chip at the start of a line (fee-collect.png). */
const classChip = (className: string) => className.replace(/^Class\s+/i, '');

function ClassChip({ className }: { className: string }) {
  return (
    <span
      className="grid h-8 min-w-8 shrink-0 place-items-center rounded-lg border border-border px-1 text-2xs font-semibold text-text-secondary"
      aria-hidden="true"
    >
      {classChip(className)}
    </span>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');

function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2">
      <h2 className="text-sm font-semibold">{children}</h2>
      {action}
    </div>
  );
}

// ------------------------------------------------------------------------------------- search

function GuardianSearch({ onPick }: { onPick: (id: string) => void }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const query = { q, limit: 10, status: 'active' as const };
  const found = useQuery({
    queryKey: ['school', 'guardians', 'counter', query],
    queryFn: () => unwrap(guardiansApi.GET('/api/v1/guardians', { params: { query } })),
    enabled: q.length >= 2,
  });
  return (
    <Card className="max-w-2xl gap-0 py-0">
      <SectionTitle>Find the family</SectionTitle>
      <div className="grid gap-1.5 px-4 pb-4">
        <Label htmlFor="counter-search">Guardian</Label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-2 left-2.5 size-4 text-icon-secondary" aria-hidden="true" />
          <Input
            id="counter-search"
            className="pl-8"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Name or phone digits"
            autoFocus
          />
        </div>
      </div>
      <div className="border-t border-border-secondary">
        {q.length < 2 ? (
          <p className="px-4 py-3 text-sm text-text-secondary">Type at least two letters of the guardian’s name, or phone digits.</p>
        ) : found.isPending ? (
          <LoadingState rows={3} />
        ) : found.error ? (
          <ErrorState error={found.error} onRetry={() => void found.refetch()} />
        ) : found.data.data.length === 0 ? (
          <EmptyState title="No guardian found" description="Check the spelling, or search by phone digits." />
        ) : (
          <ul className="p-2">
            {found.data.data.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-border-focus"
                  onClick={() => onPick(g.id)}
                >
                  <FamilyAvatar name={g.fullName} />
                  <span className="grid">
                    <span className="text-sm font-semibold">{g.fullName}</span>
                    {g.phone && <span className="text-sm text-text-secondary tabular-nums">{g.phone}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

function FamilyAvatar({ name }: { name: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-info-bg text-xs font-semibold text-info-text" aria-hidden="true">
      {initials(name)}
    </span>
  );
}

// --------------------------------------------------------------------------------- the family

function FamilyDues({ guardianId, onBack, onDone }: { guardianId: string; onBack: () => void; onDone: (p: PaymentDto) => void }) {
  const dues = useQuery({
    queryKey: [...feesKeys.all, 'dues', guardianId],
    queryFn: () => unwrap(paymentsApi.GET('/api/v1/guardians/{id}/dues', { params: { path: { id: guardianId } } })),
  });
  return (
    <QueryStates query={dues} notFound={{ title: 'Guardian not found', description: 'Search again.' }}>
      {(data) =>
        data.children.length === 0 ? (
          <div className="grid gap-4">
            <FamilyCard name={data.fullName} rows={[]} onBack={onBack} />
            <Card>
              <EmptyState title="No children linked" description="This guardian has no live link to a student." />
            </Card>
          </div>
        ) : (
          <PaymentForm guardianId={guardianId} name={data.fullName} rows={data.children} onBack={onBack} onDone={onDone} />
        )
      }
    </QueryStates>
  );
}

function FamilyCard({ name, rows, onBack }: { name: string; rows: GuardianChildDuesDto[]; onBack: () => void }) {
  const children = [...new Map(rows.map((r) => [r.studentId, r])).values()];
  return (
    <Card className="gap-0 py-0">
      <SectionTitle
        action={
          <Button variant="outline" size="sm" onClick={onBack}>
            Another guardian
          </Button>
        }
      >
        Family
      </SectionTitle>
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-lg bg-surface-secondary p-3">
        <FamilyAvatar name={name} />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{name}</p>
          {children.length > 0 && (
            <p className="truncate text-sm text-text-secondary">{children.map((c) => `${c.fullName} (${classChip(c.className)})`).join(' · ')}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function PaymentForm({
  guardianId,
  name,
  rows,
  onBack,
  onDone,
}: {
  guardianId: string;
  name: string;
  rows: GuardianChildDuesDto[];
  onBack: () => void;
  onDone: (p: PaymentDto) => void;
}) {
  const queryClient = useQueryClient();
  const years = useMemo(() => {
    const seen = new Map<string, { id: string; name: string; owed: number; closed: boolean }>();
    for (const r of rows) {
      const y = seen.get(r.academicYearId) ?? { id: r.academicYearId, name: r.academicYearName, owed: 0, closed: r.academicYearClosed };
      y.owed += r.outstanding;
      seen.set(r.academicYearId, y);
    }
    return [...seen.values()];
  }, [rows]);
  const [yearId, setYearId] = useState(years.find((y) => y.owed > 0)?.id ?? years[0]?.id ?? '');
  const children = rows.filter((r) => r.academicYearId === yearId);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(children.filter((c) => c.outstanding > 0).map((c) => c.studentId)));
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<CounterPaymentMethod>('cash');
  const [reference, setReference] = useState('');
  const [receivedOn, setReceivedOn] = useState(todayInSchool());
  const [advanceFor, setAdvanceFor] = useState('');
  const [preview, setPreview] = useState<PaymentPreviewDto | null>(null);
  const [key, setKey] = useState(newIdempotencyKey);
  const [error, setError] = useState<string | null>(null);
  const today = todayInSchool();

  const studentIds = children.map((c) => c.studentId).filter((id) => picked.has(id));
  const intent: PaymentIntent = { academicYearId: yearId, payerGuardianId: guardianId, studentIds, amount: Number(amount) };
  const ready = studentIds.length > 0 && Number(amount) > 0;
  const nameOf = (id: string) => rows.find((r) => r.studentId === id)?.fullName ?? '';
  const owed = children.filter((c) => picked.has(c.studentId)).reduce((sum, c) => sum + c.outstanding, 0);

  const changed = () => {
    setPreview(null);
    setError(null);
  };
  const runPreview = useMutation({
    mutationFn: () => unwrap(paymentsApi.POST('/api/v1/payments/preview', { body: intent })),
    onSuccess: setPreview,
    onError: (e) => setError(e instanceof ApiError ? e.message : 'The preview failed.'),
  });
  const save = useMutation({
    mutationFn: () =>
      unwrap(
        paymentsApi.POST('/api/v1/payments', {
          params: { header: { 'Idempotency-Key': key } },
          body: {
            ...intent,
            method,
            receivedOn,
            ...(method !== 'cash' && { reference: reference.trim() }),
            ...(advanceFor && { advanceForStudentId: advanceFor }),
          },
        }),
      ),
    onSuccess: (payment) => {
      void queryClient.invalidateQueries({ queryKey: feesKeys.all });
      toast.success(`Receipt ${payment.receipt?.receiptLabel ?? ''} recorded.`);
      onDone(payment);
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === ErrorCode.IDEMPOTENCY_KEY_REUSED) setKey(newIdempotencyKey());
      if (e instanceof ApiError && (e.status === 409 || e.status === 422)) {
        const field = (e.details as { fields?: { message: string }[] } | null)?.fields?.[0]?.message;
        setError(field ?? e.message);
        return;
      }
      toastApiError(e);
    },
  });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 gap-4">
        <FamilyCard name={name} rows={rows} onBack={onBack} />
        {years.length > 1 && (
          <div className="flex flex-wrap gap-0.5" role="radiogroup" aria-label="Academic year">
            {years.map((y) => (
              <button
                key={y.id}
                type="button"
                role="radio"
                aria-checked={y.id === yearId}
                className={tabClass(y.id === yearId)}
                onClick={() => {
                  setYearId(y.id);
                  setPicked(new Set(rows.filter((r) => r.academicYearId === y.id && r.outstanding > 0).map((r) => r.studentId)));
                  changed();
                }}
              >
                {y.name} · owes {formatRupees(y.owed)}
                {y.closed && ' (closed)'}
              </button>
            ))}
          </div>
        )}
        <Card className="gap-0 py-0">
          <SectionTitle action={<span className="text-sm text-text-secondary">Oldest dues are paid first</span>}>Dues</SectionTitle>
          {children.map((child) => (
            <section key={child.studentId} className="border-t border-border-secondary">
              <label className="flex items-center gap-3 px-4 py-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={picked.has(child.studentId)}
                  onChange={(e) => {
                    const next = new Set(picked);
                    if (e.target.checked) next.add(child.studentId);
                    else next.delete(child.studentId);
                    setPicked(next);
                    changed();
                  }}
                />
                {child.fullName}
                <span className="font-normal text-text-secondary">{child.className}</span>
                <span className="ml-auto tabular-nums">owes {formatRupees(child.outstanding)}</span>
              </label>
              {child.advance > 0 && (
                <p className="-mt-2 px-4 pb-2 pl-11 text-sm text-text-secondary">Advance held: {formatRupees(child.advance)} (spent first)</p>
              )}
              {child.openCharges.length > 0 && (
                <ul>
                  {child.openCharges.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 border-t border-border-secondary py-2.5 pr-4 pl-11">
                      <ClassChip className={child.className} />
                      <span className="min-w-0 flex-1 text-sm">{c.description}</span>
                      <span className="text-sm text-text-secondary">Due {formatDate(c.dueOn)}</span>
                      {c.dueOn < today && (
                        <Badge variant="critical" progress="incomplete">
                          Overdue
                        </Badge>
                      )}
                      <span className="w-24 text-right text-sm tabular-nums">{formatRupees(c.outstanding)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </Card>
        <Card className="gap-0 py-0">
          <SectionTitle>Payment</SectionTitle>
          <form
            noValidate
            className="grid gap-4 px-4 pb-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (preview) save.mutate();
              else if (ready) runPreview.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="counter-amount">Amount (Rs)</Label>
                <Input
                  id="counter-amount"
                  inputMode="numeric"
                  maxLength={8}
                  value={amount}
                  onChange={(e) => {
                    setAmount(digitsOnly(e.target.value));
                    changed();
                  }}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="counter-method">Method</Label>
                <NativeSelect
                  id="counter-method"
                  value={method}
                  onChange={(e) => {
                    setMethod(e.target.value as CounterPaymentMethod);
                    changed();
                  }}
                >
                  {COUNTER_PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {PAYMENT_METHOD_LABELS[m]}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              {method !== 'cash' && (
                <div className="grid gap-1.5">
                  <Label htmlFor="counter-reference">Slip reference</Label>
                  <Input id="counter-reference" maxLength={60} value={reference} onChange={(e) => setReference(e.target.value)} />
                </div>
              )}
              <div className="grid gap-1.5">
                <Label htmlFor="counter-date">Received on</Label>
                <Input id="counter-date" type="date" max={todayInSchool()} value={receivedOn} onChange={(e) => setReceivedOn(e.target.value)} />
              </div>
              {studentIds.length > 1 && (
                <div className="grid gap-1.5">
                  <Label htmlFor="counter-advance">Any money left over is an advance for</Label>
                  <NativeSelect id="counter-advance" value={advanceFor} onChange={(e) => setAdvanceFor(e.target.value)}>
                    <option value="">Choose if asked</option>
                    {studentIds.map((id) => (
                      <option key={id} value={id}>
                        {nameOf(id)}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </div>
            <dl className="grid gap-2 rounded-lg border border-border p-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt>Owed by the children named</dt>
                <dd className="tabular-nums">{formatRupees(owed)}</dd>
              </div>
              {preview && (
                <div className="grid gap-1.5 border-t border-border-secondary pt-2">
                  <dt className="font-medium">Where the money goes</dt>
                  {preview.allocations.map((a) => (
                    <dd key={`${a.chargeId}-${a.fromAdvance}`} className="flex justify-between gap-3 text-text-secondary">
                      <span>
                        {a.studentName}: {a.feeHeadName} {a.period ? formatMonth(a.period) : ''}
                        {a.fromAdvance && (
                          <Badge variant="ghost" className="ml-1">
                            advance
                          </Badge>
                        )}
                      </span>
                      <span className="text-text tabular-nums">{formatRupees(a.amount)}</span>
                    </dd>
                  ))}
                  {preview.remainder > 0 && (
                    <dd className="flex justify-between gap-3 text-text-secondary">
                      <span>Left over as an advance</span>
                      <span className="text-text tabular-nums">{formatRupees(preview.remainder)}</span>
                    </dd>
                  )}
                </div>
              )}
              <div className="flex justify-between gap-3 border-t border-border-secondary pt-2 font-semibold">
                <dt>Paying now</dt>
                <dd className="tabular-nums">{formatRupees(Number(amount) || 0)}</dd>
              </div>
            </dl>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={!ready || runPreview.isPending || save.isPending}>
                {save.isPending ? 'Saving…' : preview ? `Save ${formatRupees(Number(amount))}` : runPreview.isPending ? 'Checking…' : 'Preview'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
      <Card className="gap-0 py-0">
        <SectionTitle>Children</SectionTitle>
        <dl className="grid gap-2 px-4 pb-4 text-sm">
          {children.map((c) => (
            <div key={c.studentId} className="flex justify-between gap-3">
              <dt>{c.fullName}</dt>
              <dd className="text-text-secondary tabular-nums">
                {classChip(c.className)} · {formatRupees(c.outstanding)}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}

// -------------------------------------------------------------------------------------- done

/** After saving (fee-collect-done.png): the success banner, the lines paid, the next step. */
function Done({ payment, onSameFamily, onNextFamily }: { payment: PaymentDto; onSameFamily: () => void; onNextFamily: () => void }) {
  const lines = payment.receipt?.lines ?? [];
  return (
    <div className="grid gap-4">
      <Alert variant="success" role="status">
        <CircleCheckIcon />
        <AlertTitle>
          Receipt {payment.receipt?.receiptLabel}: {formatRupees(payment.amount)} from {payment.payerName}
        </AlertTitle>
        <AlertDescription>
          {PAYMENT_METHOD_LABELS[payment.method]}, received {formatDate(payment.receivedOn)}, recorded by {payment.recordedByName}.
          <div className="mt-3 flex flex-wrap gap-2">
            {payment.receipt && (
              <a className={buttonVariants({ variant: 'outline' })} href={receiptPrintUrl(payment.receipt.id)} target="_blank" rel="noopener noreferrer">
                <PrinterIcon />
                Print receipt
              </a>
            )}
            <Button variant="outline" onClick={onSameFamily}>
              Same family again
            </Button>
            <Button onClick={onNextFamily}>Next family</Button>
          </div>
        </AlertDescription>
      </Alert>
      {payment.possibleDuplicate && (
        <Alert variant="warning">
          <AlertDescription>The same method, reference and date were recorded before. Check it is not the same slip twice.</AlertDescription>
        </Alert>
      )}
      {lines.length > 0 && (
        <Card className="gap-0 py-0">
          <SectionTitle action={<span className="text-sm text-text-secondary">{lines.length} {lines.length === 1 ? 'charge' : 'charges'}</span>}>
            Paid charges
          </SectionTitle>
          <ul>
            {lines.map((line) => (
              <li key={`${line.chargeId}-${line.studentId}`} className="flex items-center gap-3 border-t border-border-secondary px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {line.feeHeadName ?? 'Advance'}
                    {line.period && ` · ${formatMonth(line.period)}`}
                  </p>
                  <p className="text-sm text-text-secondary">{line.studentName}</p>
                </div>
                <span className="text-sm tabular-nums">{formatRupees(line.amount)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
