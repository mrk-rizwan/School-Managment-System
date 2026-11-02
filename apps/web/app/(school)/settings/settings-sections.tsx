'use client';

import { Capability } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import { QueryStates } from '@/components/page-states';
import { unwrap } from '@/lib/api/client';
import { messagingApi } from '@/lib/api/school-messaging-contract';
import { schoolKeys, useCapabilities } from '@/lib/school-session';
import { BillingStatusCard } from './billing-status';
import { DeviceTokenCard } from './device-token-card';
import { PaymentAccountsCard } from './payment-accounts';
import { SettingsSection } from './settings-frame';
import { SupportSessionsCard } from './support-sessions-card';

// The settings sections that are one card each, moved from the single settings page unchanged.

const SETTINGS_KEY_NEEDED = 'School settings are changed by the principal. Ask your principal if you need something changed.';

export function PaymentAccountsSection() {
  const { can } = useCapabilities();
  // Read with any finance key (the API's FINANCE_READERS); the card decides who may change them.
  const allowed = [
    Capability.FEE_HEAD_MANAGE,
    Capability.CHARGE_CREATE,
    Capability.FEE_STATEMENT_VIEW,
    Capability.PAYMENT_RECORD,
  ].some((capability) => can(capability));
  return (
    <SettingsSection title="Payment accounts" description="Where parents pay by bank or wallet." allowed={allowed}>
      <PaymentAccountsCard />
    </SettingsSection>
  );
}

export function DeviceSection() {
  const { can } = useCapabilities();
  const allowed = can(Capability.SCHOOL_SETTINGS_MANAGE);
  const settings = useQuery({
    queryKey: schoolKeys.settings,
    queryFn: () => unwrap(messagingApi.GET('/api/v1/school/settings')),
    enabled: allowed,
  });
  return (
    <SettingsSection
      title="Biometric device"
      description="Staff attendance from a fingerprint or face device."
      allowed={allowed}
      noPermission={SETTINGS_KEY_NEEDED}
    >
      <QueryStates query={settings} loadingRows={2}>
        {(data) => <DeviceTokenCard rotatedAt={data.deviceTokenRotatedAt} />}
      </QueryStates>
    </SettingsSection>
  );
}

export function SubscriptionSection() {
  const { can } = useCapabilities();
  return (
    <SettingsSection
      title="Subscription"
      description="Your school’s ASMS plan and invoices."
      allowed={can(Capability.SCHOOL_SETTINGS_MANAGE)}
      noPermission={SETTINGS_KEY_NEEDED}
    >
      <BillingStatusCard />
    </SettingsSection>
  );
}

export function SupportSection() {
  const { can } = useCapabilities();
  return (
    <SettingsSection
      title="Support access"
      description="Read-only access ASMS support may open when you ask for help."
      allowed={can(Capability.SCHOOL_SETTINGS_MANAGE)}
      noPermission={SETTINGS_KEY_NEEDED}
    >
      <SupportSessionsCard />
    </SettingsSection>
  );
}
