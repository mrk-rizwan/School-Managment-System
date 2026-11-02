'use client';

import { addDaysTo, Capability, yearMonthOf } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { unwrap } from '@/lib/api/client';
import { approvalsApi } from '@/lib/api/school-approvals-contract';
import { staffContractsApi } from '@/lib/api/school-staff-contracts-contract';
import { todayInSchool } from '@/lib/format';
import { useCapabilities, useSchoolMe } from '@/lib/school-session';
import { weekAgo } from '../fees/_lib/fees-ui';
import { ENDING_WITHIN_DAYS } from '../staff/contracts/ending-contracts';

/** A figure still loading, or one that failed, shows a dash (its source page explains). */
const figure = (q: { data?: number }) => (q.data === undefined ? '—' : String(q.data));

function Tile({ label, value, detail, href, testId }: { label: string; value: string; detail: string; href: string; testId: string }) {
  return (
    <Link href={href} className="rounded-lg p-3 no-underline hover:bg-surface-hover" data-testid={`home.watch.${testId}`}>
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-1 text-base font-semibold text-text tabular-nums">{value}</p>
      <p className="text-xs text-text-secondary">{detail}</p>
    </Link>
  );
}

/**
 * The principal's watch figures (slice 27's dashboard tiles, moved from Approvals to Home by
 * mockups/approvals.html, approved 2026-11-02): charges voided this week, contracts ending, and
 * self-approved expenses this month. Today's collections and the outstanding total are Home's
 * metrics already. Each figure is fetched only when the principal may read its source.
 */
export function PrincipalWatch() {
  const me = useSchoolMe();
  const { can } = useCapabilities();
  const principal = me.data?.roles.includes('principal') ?? false;
  const charges = principal && (can(Capability.FEE_STATEMENT_VIEW) || can(Capability.CHARGE_CREATE));
  const expenses = principal && (can(Capability.EXPENSE_APPROVE) || can(Capability.FINANCE_REPORT_VIEW));
  // Phase 5 slice 39 (R320): contracts ending within 30 days or expired, not ended.
  const contracts = principal && can(Capability.STAFF_CONTRACT_MANAGE);
  const today = todayInSchool();
  const monthStart = `${yearMonthOf(today)}-01`;

  const voided = useQuery({
    queryKey: ['school', 'home', 'watch', 'voided', weekAgo()],
    queryFn: async () =>
      (await unwrap(approvalsApi.GET('/api/v1/charges', { params: { query: { page: 1, limit: 1, status: 'voided', voidedFrom: weekAgo() } } })))
        .total,
    enabled: charges,
  });
  const selfApproved = useQuery({
    queryKey: ['school', 'home', 'watch', 'self-approved', monthStart],
    queryFn: async () =>
      (
        await unwrap(
          approvalsApi.GET('/api/v1/expenses', { params: { query: { page: 1, limit: 1, selfApproved: true, decidedFrom: monthStart } } }),
        )
      ).total,
    enabled: expenses,
  });
  const contractsEnding = useQuery({
    queryKey: ['school', 'home', 'watch', 'contracts', today],
    queryFn: async () =>
      (
        await unwrap(
          staffContractsApi.GET('/api/v1/staff-contracts', { params: { query: { endsBy: addDaysTo(today, ENDING_WITHIN_DAYS), page: 1, limit: 1 } } }),
        )
      ).total,
    enabled: contracts,
  });

  if (!charges && !expenses && !contracts) return null;
  return (
    <Card className="mb-4 gap-0 py-0" data-testid="home.watch">
      <h2 className="px-4 pt-4 text-sm font-semibold">Keep an eye on</h2>
      <div className="grid grid-cols-1 gap-1 p-2 sm:grid-cols-3">
        {charges && <Tile label="Charges voided" value={figure(voided)} detail="Last 7 days" href="/fees/charges" testId="voided" />}
        {contracts && (
          <Tile label="Contracts ending" value={figure(contractsEnding)} detail={`In ${ENDING_WITHIN_DAYS} days or expired`} href="/staff/contracts" testId="contracts" />
        )}
        {expenses && <Tile label="Self-approved expenses" value={figure(selfApproved)} detail="This month" href="/expenses" testId="selfApproved" />}
      </div>
    </Card>
  );
}
