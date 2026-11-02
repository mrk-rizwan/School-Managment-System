import type { Metadata } from 'next';
import { SupportSection } from '../settings-sections';

export const metadata: Metadata = { title: 'Support access' };

export default function Page() {
  return <SupportSection />;
}
