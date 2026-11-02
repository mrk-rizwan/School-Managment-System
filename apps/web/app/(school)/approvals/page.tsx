import type { Metadata } from 'next';
import { ApprovalsBoard } from './approvals-board';

export const metadata: Metadata = { title: 'Approvals' };

// Approvals (phase-3-financial.md slice 27, R227; mockups/approvals.html): the requests waiting for
// the user's decision, oldest first, each decided in a sheet. Data is fetched by the browser (plan
// §1); the header lives in the client board for its icon.
export default function ApprovalsPage() {
  return <ApprovalsBoard />;
}
