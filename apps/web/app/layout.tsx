import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { connection } from 'next/server';
import { Providers } from './providers';
import './globals.css';

// Inter (SIL OFL, app/fonts/OFL.txt), served from our own origin: the CSP allows font-src 'self'
// only, so no font is ever fetched from a third party.
const inter = localFont({
  src: './fonts/InterVariable-latin.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'ASMS', template: '%s · ASMS' },
  description: 'School management',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Render per request so Next can stamp the CSP nonce from proxy.ts on its scripts.
  // A prerendered page would carry no nonce and its scripts would be blocked.
  await connection();

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
