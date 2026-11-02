'use client';

import { ErrorCode, formatRupees } from '@asms/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ConfirmWithReasonDialog } from '@/components/confirm-with-reason-dialog';
import { FormField, FormRootError, applyApiError } from '@/components/form-field';
import { EmptyState, ErrorState, LoadingState } from '@/components/page-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { OPTIONS_LIMIT, unwrap } from '@/lib/api/client';
import { ApiError, toastApiError } from '@/lib/api/errors';
import { billingApi, type InvoiceDto, type SchoolBillingDto } from '@/lib/api/platform-billing-contract';
import type { SchoolDto } from '@/lib/api/platform-contract';
import { formatDate } from '@/lib/format';
import { platformKeys } from '@/lib/platform-session';
import { formatBand, formatYearMonth, InvoiceStatusBadge } from '../../billing-ui';

/**
 * A school's place in platform billing (contracts/slice-26.md §1.2): its plan (derived each month
 * from its student count, or pinned by hand), its latest count, its SMS limit and whether that was
 * set by hand, its last 12 invoices, and after termination when retention ends. One read, shared
 * by the page header, the summary strip and the Billing card (the same query key).
 */
export function useSchoolBilling(schoolId: string) {
  return useQuery({
    queryKey: platformKeys.billing(schoolId),
    queryFn: () =>
      unwrap(billingApi.GET('/api/v1/platform/schools/{id}/billing', { params: { path: { id: schoolId } } })),
  });
}

/** The invoice a payment is recorded against: the oldest one still issued and unpaid. */
export function unpaidInvoice(billing: SchoolBillingDto | undefined): InvoiceDto | null {
  const unpaid = (billing?.invoices ?? []).filter((invoice) => invoice.status === 'issued');
  return unpaid.sort((a, b) => a.dueOn.localeCompare(b.dueOn))[0] ?? null;
}

function useRefreshBilling(schoolId: string) {
  const queryClient = useQueryClient();
  return (view?: SchoolBillingDto) => {
    if (view) queryClient.setQueryData(platformKeys.billing(schoolId), view);
    else void queryClient.invalidateQueries({ queryKey: platformKeys.billing(schoolId) });
    void queryClient.invalidateQueries({ queryKey: platformKeys.school(schoolId) });
  };
}

/**
 * The strip at the top of the page (platform-school.html): the plan, the students on the roll and
 * the monthly SMS limit. Hidden if billing could not be read; the Billing card says so.
 */
export function BillingSummary({ school }: { school: SchoolDto }) {
  const billing = useSchoolBilling(school.id);
  const refresh = useRefreshBilling(school.id);
  const useAllowance = useMutation({
    mutationFn: () =>
      unwrap(billingApi.POST('/api/v1/platform/schools/{id}/use-plan-allowance', { params: { path: { id: school.id } } })),
    onSuccess: (view) => {
      refresh(view);
      toast.success(`The SMS limit now follows the plan: ${view.smsCap.value.toLocaleString('en-PK')} a month.`);
    },
    onError: (error) => toastApiError(error),
  });
  if (billing.error) return null;
  const data = billing.data;
  const terminated = school.status === 'terminated';

  return (
    <Card className="gap-0 py-0">
      <dl className="grid sm:grid-cols-3">
        <Figure label="Plan" value={data && (data.subscription?.planName ?? 'None yet')} />
        <Figure
          label="Students on the roll"
          value={data && (data.metrics ? data.metrics.activeStudents.toLocaleString('en-PK') : 'Not counted yet')}
          note={data?.metrics ? `Counted ${formatDate(data.metrics.day)}` : undefined}
        />
        <Figure
          label="Monthly SMS limit"
          value={data && data.smsCap.value.toLocaleString('en-PK')}
          note={
            data &&
            (data.smsCap.overridden ? (
              <span className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">Set by hand</Badge>
                {!terminated && (
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto px-0 text-xs"
                    disabled={useAllowance.isPending}
                    onClick={() => useAllowance.mutate()}
                  >
                    Use the plan’s allowance
                  </Button>
                )}
              </span>
            ) : (
              'The plan’s allowance'
            ))
          }
        />
      </dl>
    </Card>
  );
}

function Figure({ label, value, note }: { label: string; value: string | undefined; note?: React.ReactNode }) {
  return (
    <div className="border-border-secondary px-4 py-3 max-sm:not-first:border-t sm:not-first:border-l">
      <dt className="text-xs text-text-secondary">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold tabular-nums">
        {value ?? <span className="text-text-secondary">—</span>}
      </dd>
      {note && <dd className="mt-0.5 text-xs text-text-secondary">{note}</dd>}
    </div>
  );
}

/** The Billing card: the plan and how it was set, pinning, and the last 12 invoices. */
export function SchoolBilling({ school }: { school: SchoolDto }) {
  const [assigning, setAssigning] = useState(false);
  const [unpinning, setUnpinning] = useState(false);
  const billing = useSchoolBilling(school.id);
  const refresh = useRefreshBilling(school.id);

  const unpin = useMutation({
    mutationFn: (reason: string) =>
      unwrap(
        billingApi.POST('/api/v1/platform/schools/{id}/unpin-plan', {
          params: { path: { id: school.id } },
          body: { reason },
        }),
      ),
    onSuccess: (view) => {
      refresh(view);
      setUnpinning(false);
      toast.success(
        view.subscription
          ? `Unpinned. Now on ${view.subscription.planName}, from its student count.`
          : 'Unpinned. The next monthly run sets the plan from the student count.',
      );
    },
    onError: (error) => toastApiError(error),
  });

  if (billing.isPending || billing.error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Billing</CardTitle>
        </CardHeader>
        {billing.error ? (
          <ErrorState error={billing.error} onRetry={() => void billing.refetch()} />
        ) : (
          <CardContent>
            <LoadingState rows={3} />
          </CardContent>
        )}
      </Card>
    );
  }
  const data = billing.data;
  const terminated = school.status === 'terminated';
  const sub = data.subscription;

  return (
    <Card className="pb-0">
      <CardHeader>
        <CardTitle>Billing</CardTitle>
        <CardDescription>
          Billed each month on the plan whose band holds the school’s student count, unless pinned to a plan.
        </CardDescription>
        {!terminated && (
          <CardAction className="flex flex-wrap gap-3">
            <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setAssigning(true)}>
              {sub?.pinned ? 'Change pinned plan' : 'Pin to a plan'}
            </Button>
            {sub?.pinned && (
              <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setUnpinning(true)}>
                Unpin
              </Button>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          {sub ? (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{sub.planName}</span>
              <Badge variant="neutral">{sub.pinned ? 'Pinned' : 'From count'}</Badge>
            </span>
          ) : (
            <span className="text-text-secondary">No plan yet</span>
          )}
          {sub && <span className="text-text-secondary">since {formatDate(sub.startedOn)}</span>}
        </div>
        {data.terminatedAt && (
          <p className="text-sm text-text-secondary">
            Terminated {formatDate(data.terminatedAt)}. Its data is kept until{' '}
            <span className="font-medium text-text">{data.retentionEndsOn ? formatDate(data.retentionEndsOn) : '—'}</span>;
            nothing is deleted automatically.
          </p>
        )}
      </CardContent>

      {data.invoices.length === 0 ? (
        <div className="border-t border-border-secondary">
          <EmptyState title="No invoices yet" description="The first is issued on the 1st after the school becomes active." />
        </div>
      ) : (
        <>
          <div className="border-t border-border-secondary">
            <Table aria-label="Invoices">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Invoice</TableHead>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Students</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.invoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-transparent">
                    <TableCell className="tabular-nums">{invoice.invoiceNo}</TableCell>
                    <TableCell>{formatYearMonth(invoice.yearMonth)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {invoice.studentCount.toLocaleString('en-PK')}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatRupees(invoice.amount)}</TableCell>
                    <TableCell className="tabular-nums">{formatDate(invoice.dueOn)}</TableCell>
                    <TableCell>
                      <InvoiceStatusBadge invoice={invoice} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-secondary bg-surface-secondary px-4 py-2 text-xs text-text-secondary">
            <span>Last 12 invoices, newest first</span>
            <Link href={`/platform/invoices?schoolId=${school.id}`} className="text-text-link hover:underline">
              All invoices for this school
            </Link>
          </div>
        </>
      )}

      <Dialog open={assigning} onOpenChange={(open) => !open && setAssigning(false)}>
        <DialogContent>
          {assigning && (
            <AssignPlanForm
              school={school}
              currentStart={sub?.startedOn ?? null}
              onDone={(changed) => {
                setAssigning(false);
                if (changed) refresh();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <ConfirmWithReasonDialog
        open={unpinning}
        onOpenChange={setUnpinning}
        title={`Unpin ${school.name}`}
        description="From today the school is billed on the plan its student count falls in, and its SMS limit follows that plan unless it was set by hand."
        confirmLabel="Unpin"
        minLength={3}
        pending={unpin.isPending}
        onConfirm={(reason) => unpin.mutate(reason)}
      />
    </Card>
  );
}

const todayInKarachi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());

const assignSchema = z.object({
  planId: z.string().min(1, 'Pick a plan.'),
  startedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick the first day.'),
  reason: z.string().trim().min(3, 'Say why, in at least 3 characters.').max(500, 'Use at most 500 characters.'),
});
type AssignValues = z.infer<typeof assignSchema>;

function AssignPlanForm({
  school,
  currentStart,
  onDone,
}: {
  school: SchoolDto;
  currentStart: string | null;
  onDone: (changed: boolean) => void;
}) {
  const plans = useQuery({
    queryKey: [...platformKeys.plans, 'options'],
    queryFn: () =>
      unwrap(billingApi.GET('/api/v1/platform/plans', { params: { query: { status: 'active', limit: OPTIONS_LIMIT } } })),
  });
  const form = useForm<AssignValues>({
    resolver: zodResolver(assignSchema),
    defaultValues: { planId: '', startedOn: todayInKarachi(), reason: '' },
  });
  const assign = useMutation({
    mutationFn: (v: AssignValues) =>
      unwrap(
        billingApi.POST('/api/v1/platform/schools/{id}/assign-plan', {
          params: { path: { id: school.id } },
          body: v,
        }),
      ),
    onSuccess: (sub) => {
      toast.success(`${school.name} is pinned to ${sub.planName}.`);
      onDone(true);
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === ErrorCode.PLAN_ARCHIVED) {
        form.setError('planId', { message: 'That plan has been archived. Pick another.' }, { shouldFocus: true });
        void plans.refetch();
        return;
      }
      applyApiError(form, error);
    },
  });

  const options = [
    { value: '', label: plans.isPending ? 'Loading plans…' : 'Choose a plan' },
    ...(plans.data?.data ?? []).map((p) => ({
      value: p.id,
      label: `${p.name}: ${formatBand(p)}, ${formatRupees(p.monthlyPrice)} a month`,
    })),
  ];

  return (
    <form noValidate className="grid gap-4" onSubmit={form.handleSubmit((v) => assign.mutate(v))}>
      <DialogHeader>
        <DialogTitle>Pin {school.name} to a plan</DialogTitle>
        <DialogDescription>
          The school is billed on this plan whatever its student count, until unpinned. Its SMS limit becomes the plan’s
          allowance, replacing any limit set by hand.
        </DialogDescription>
      </DialogHeader>
      <FormRootError form={form} />
      <FormField control={form.control} name="planId" label="Plan" options={options} />
      <FormField
        control={form.control}
        name="startedOn"
        label="From"
        type="date"
        hint={currentStart ? `On or after ${formatDate(currentStart)}, when the current plan started.` : undefined}
      />
      <FormField control={form.control} name="reason" label="Reason" maxLength={500} />
      <DialogFooter>
        <Button type="button" variant="outline" disabled={assign.isPending} onClick={() => onDone(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={assign.isPending}>
          {assign.isPending ? 'Saving…' : 'Pin to plan'}
        </Button>
      </DialogFooter>
    </form>
  );
}
