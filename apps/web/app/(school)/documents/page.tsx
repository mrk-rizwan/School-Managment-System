import type { Metadata } from 'next';
import { DocumentsQueue } from './documents-queue';

export const metadata: Metadata = { title: 'Documents' };

// Document verification (Phase 5 slice 40). Data is fetched by the browser (plan §1).
export default function DocumentsPage() {
  return <DocumentsQueue />;
}
