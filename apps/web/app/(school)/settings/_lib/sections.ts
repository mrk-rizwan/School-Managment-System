import {
  BookOpenIcon,
  ClockIcon,
  EyeIcon,
  FileUpIcon,
  LandmarkIcon,
  MessageSquareIcon,
  ReceiptTextIcon,
  ScrollTextIcon,
  StoreIcon,
  TagIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from 'lucide-react';
import type { NavItem } from '@/lib/nav';

// The settings section list (asms-polaris-ui mockups/settings.html, approved 2026-11-02). Each
// entry is shown by the same keys as its page (hidden, not greyed); the sections that live
// elsewhere (academic structure, fee heads, users, roles, audit, imports) are links to their own
// pages. Hiding an entry is a convenience only: the API enforces every capability itself.

/** Readers of the payment accounts (the API's FINANCE_READERS). */
const FINANCE_READERS = ['fee_head.manage', 'charge.create', 'fee.statement.view', 'payment.record'] as const;
const SETTINGS = 'school.settings.manage';

/** The School settings section: its own route, and the settings index on a wide screen. */
export const SCHOOL_SETTINGS_HREF = '/settings/school';

export const SETTINGS_SECTIONS: readonly { heading: string; items: NavItem[] }[] = [
  {
    heading: 'School',
    items: [
      { href: SCHOOL_SETTINGS_HREF, label: 'School settings', icon: StoreIcon, capability: SETTINGS, group: 'settings' },
      { href: '/settings/messaging', label: 'Messaging', icon: MessageSquareIcon, capability: SETTINGS, group: 'settings' },
      {
        href: '/settings/payment-accounts',
        label: 'Payment accounts',
        icon: LandmarkIcon,
        capability: FINANCE_READERS,
        group: 'settings',
      },
      { href: '/settings/device', label: 'Biometric device', icon: ClockIcon, capability: SETTINGS, group: 'settings' },
    ],
  },
  {
    heading: 'Structure',
    items: [
      { href: '/academics', label: 'Academic structure', icon: BookOpenIcon, capability: null, capacity: 'staff', group: 'settings' },
      // Fee heads stay under Fees (owner, 2026-11-02); Settings only links to them.
      {
        href: '/fees/heads',
        label: 'Fee heads',
        icon: TagIcon,
        capability: [...FINANCE_READERS, 'payment.verify'],
        group: 'settings',
      },
    ],
  },
  {
    heading: 'People and access',
    items: [
      { href: '/users', label: 'User accounts', icon: UserRoundIcon, capability: 'user.account.manage', group: 'settings' },
      {
        href: '/custom-roles',
        label: 'Roles and permissions',
        icon: UsersRoundIcon,
        capability: 'user.account.manage',
        group: 'settings',
      },
      { href: '/audit', label: 'Audit log', icon: ScrollTextIcon, capability: 'audit.view', group: 'settings' },
      { href: '/imports', label: 'Imports', icon: FileUpIcon, capability: 'result.publish', group: 'settings' },
    ],
  },
  {
    heading: 'ASMS',
    items: [
      { href: '/settings/subscription', label: 'Subscription', icon: ReceiptTextIcon, capability: SETTINGS, group: 'settings' },
      { href: '/settings/support', label: 'Support access', icon: EyeIcon, capability: SETTINGS, group: 'settings' },
    ],
  },
];
