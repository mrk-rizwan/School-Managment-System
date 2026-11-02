import type { Metadata } from 'next';
import { PaymentAccountsSection } from '../settings-sections';

export const metadata: Metadata = { title: 'Payment accounts' };

export default function Page() {
  return <PaymentAccountsSection />;
}
