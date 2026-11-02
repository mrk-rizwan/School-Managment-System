import type { Metadata } from 'next';
import { DeviceSection } from '../settings-sections';

export const metadata: Metadata = { title: 'Biometric device' };

export default function Page() {
  return <DeviceSection />;
}
