import type { Metadata } from 'next';
import { Inter, Playfair_Display, JetBrains_Mono, Courier_Prime } from 'next/font/google';
import './globals.css';
import { NavShell } from '@/components/NavShell';

// ─── Fonts (loaded at build time via next/font — zero FOUC) ──────────────────
const inter = Inter({
  subsets:  ['latin'],
  variable: '--font-inter',
  display:  'swap',
});

const playfairDisplay = Playfair_Display({
  subsets:  ['latin'],
  variable: '--font-display',
  display:  'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets:  ['latin'],
  variable: '--font-mono',
  display:  'swap',
});

const courierPrime = Courier_Prime({
  subsets:  ['latin'],
  weight:   ['400', '700'],
  variable: '--font-screenplay',
  display:  'swap',
});

// ─── Metadata (Server Component — must live here, not in NavShell) ────────────
export const metadata: Metadata = {
  title: 'GitScript AI',
  description:
    'Professional screenplay continuity intelligence for film productions. ' +
    'Script versioning, AI story memory, and continuity analysis for major studio productions.',
};

// ─── Root layout — Server Component (no "use client") ────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={[
        inter.variable,
        playfairDisplay.variable,
        jetbrainsMono.variable,
        courierPrime.variable,
      ].join(' ')}
    >
      <body
        style={{
          margin:     0,
          padding:    0,
          background: '#FFFFFF',
          color:      '#0A0A0A',
          fontFamily: 'var(--font-inter), system-ui, sans-serif',
        }}
      >
        <NavShell>{children}</NavShell>
      </body>
    </html>
  );
}
