'use client';

import { formatRupees } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { PageHeader } from '@/components/app-shell';
import { ErrorState, LoadingState, QueryStates } from '@/components/page-states';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { unwrap } from '@/lib/api/client';
import { platformMessagingApi, type SchoolDto } from '@/lib/api/platform-messaging-contract';
import { supportApi, type SupportSessionDto } from '@/lib/api/platform-support-contract';
import { formatDate, formatDateTime } from '@/lib/format';
import { platformKeys } from '@/lib/platform-session';
import { formatYearMonth } from '../../billing-ui';
import { RecordPaymentDialog } from '../../invoices/invoice-list';
import { OpenSupportSession } from '../../support/open-support-session';
import { DemoDataBanner } from '../demo-data';
import { SchoolStatusBadge } from '../school-ui';
import { IssuePrincipalLogin } from './issue-principal-login';
import { BillingSummary, SchoolBilling, unpaidInvoice, useSchoolBilling } from './school-billing';
import { SchoolSettings } from './school-settings';
import { StatusChange } from './status-change';

/**
 * One school, as the provider sees it (platform-school.html): status and plan in the header, the
 * actions that apply to it, a summary strip, its details and messaging behind one save bar, its
 * billing, and at the side its record and support access. Only what the API serves is shown.
 */
export function SchoolDetail({ id }: { id: string }) {
  const school = useQuery({
    queryKey: platformKeys.school(id),
    queryFn: () =>
      unwrap(platformMessagingApi.GET('/api/v1/platform/schools/{id}', { params: { path: { id } } })),
  });

  return (
    <div className="mx-auto max-w-250">
      <QueryStates
        query={school}
        loadingRows={4}
        notFound={{
          title: 'School not found',
          description: 'It may have been mistyped in the address. Find it in the school list.',
        }}
      >
        {(data) => <SchoolPage school={data} />}
      </QueryStates>
    </div>
  );
}

function SchoolPage({ school }: { school: SchoolDto }) {
  const terminated = school.status === 'terminated';
  // The same read as the Billing card (one request): the plan badge, the overdue banner and
  // "Record payment" come from it.
  const billing = useSchoolBilling(school.id);
  const [paying, setPaying] = useState(false);
  const unpaid = terminated ? null : unpaidInvoice(billing.data);
  const overdue = unpaid?.overdueAt ? unpaid : null;
  const plan = billing.data?.subscription?.planName;

  return (
    <>
      <PageHeader
        back={{ href: '/platform/schools', label: 'Schools' }}
        title={school.name}
        badges={
          <>
            <SchoolStatusBadge status={school.status} />
            {plan && <Badge variant="neutral">{plan} plan</Badge>}
          </>
        }
        actions={
          !terminated && (
            <>
              {/* Phase 5 slice 45: read-only support access, with a fresh code. */}
              <OpenSupportSession school={school} />
              <IssuePrincipalLogin school={school} />
              <StatusChange school={school} />
              {/* The page's one primary, only while an invoice is issued and unpaid. */}
              {unpaid && <Button onClick={() => setPaying(true)}>Record payment</Button>}
            </>
          )
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 gap-4">
          {/* Development only; renders nothing on a real deployment. */}
          <DemoDataBanner schoolId={school.id} shortCode={school.shortCode} />
          {overdue && (
            <Alert variant="warning">
              <AlertTitle>Invoice {overdue.invoiceNo} is overdue</AlertTitle>
              <AlertDescription>
                <p>
                  {formatRupees(overdue.amount)} for {formatYearMonth(overdue.yearMonth)} was due on{' '}
                  {formatDate(overdue.dueOn)}.{' '}
                  {overdue.suspensionEligibleAt
                    ? 'It is unpaid past the grace days, so the school is eligible for suspension.'
                    : 'If it stays unpaid past the grace days, the school becomes eligible for suspension.'}{' '}
                  Suspending is always your decision; nothing happens on its own.
                </p>
              </AlertDescription>
            </Alert>
          )}
          <BillingSummary school={school} />
          {/* Keyed by the last update so the form restarts from the saved values. */}
          <SchoolSettings key={school.updatedAt} school={school} />
          {/* Slice 26: plan, pinning and invoices. */}
          <SchoolBilling school={school} />
        </div>
        <div className="grid gap-4">
          <RecordCard school={school} />
          <SupportAccessCard schoolId={school.id} />
        </div>
      </div>
      {unpaid && <RecordPaymentDialog invoice={paying ? unpaid : null} onClose={() => setPaying(false)} />}
    </>
  );
}

function RecordCard({ school }: { school: SchoolDto }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Record</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-2 text-sm">
          <Line label="Status">
            <SchoolStatusBadge status={school.status} />
          </Line>
          <Line label="Short code">{school.shortCode}</Line>
          <Line label="Time zone">{school.timezone.replaceAll('_', ' ')}</Line>
          <Line label="Created">{formatDateTime(school.createdAt)}</Line>
          {school.terminatedAt && (
            <>
              <Line label="Terminated">{formatDateTime(school.terminatedAt)}</Line>
              {/* R224: retention ends 12 months on; no purge exists. */}
              <Line label="Retention ends">{school.retentionEndsOn ? formatDate(school.retentionEndsOn) : '—'}</Line>
            </>
          )}
          <Line label="Last updated">{formatDateTime(school.updatedAt)}</Line>
        </dl>
      </CardContent>
    </Card>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  );
}

const ENDED: Record<string, string> = {
  closed: 'Closed by its holder.',
  revoked: 'Revoked by the school.',
  expired: 'Expired.',
};

/** The school's latest support session, if any (Phase 5 slice 45): open now, or when it was last. */
function SupportAccessCard({ schoolId }: { schoolId: string }) {
  const latest = useQuery({
    queryKey: [...platformKeys.support, 'school', schoolId],
    queryFn: () =>
      unwrap(
        supportApi.GET('/api/v1/platform/support-sessions', { params: { query: { schoolId, page: 1, limit: 1 } } }),
      ),
  });
  const session: SupportSessionDto | undefined = latest.data?.data[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Support access</CardTitle>
        <CardAction>
          <Link href="/platform/support" className="text-sm text-text-link hover:underline">
            All sessions
          </Link>
        </CardAction>
      </CardHeader>
      {latest.isPending ? (
        <CardContent>
          <LoadingState rows={2} />
        </CardContent>
      ) : latest.error ? (
        <ErrorState error={latest.error} onRetry={() => void latest.refetch()} />
      ) : (
        <CardContent className="grid gap-1 text-sm">
          {session?.status === 'open' ? (
            <>
              <p>
                Open until {formatDateTime(session.expiresAt)}, held by {session.mine ? 'you' : session.platformUserEmail}.
              </p>
              <p className="text-text-secondary">
                Ticket {session.ticketRef}. Read-only; the school sees a banner.
              </p>
              {session.mine && (
                <Link href={`/platform/support/${session.id}`} className="text-text-link hover:underline">
                  Read through it
                </Link>
              )}
            </>
          ) : (
            <>
              <p>No access open.</p>
              {session && (
                <p className="text-text-secondary">
                  Last opened {formatDate(session.openedAt)} by {session.mine ? 'you' : session.platformUserEmail} for
                  ticket {session.ticketRef}. {ENDED[session.endKind ?? 'expired']}
                </p>
              )}
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}
