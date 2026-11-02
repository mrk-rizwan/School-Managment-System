import type { Metadata } from 'next';
import { SubscriptionSection } from '../settings-sections';

export const metadata: Metadata = { title: 'Subscription' };

export default function Page() {
  return <SubscriptionSection />;
}
