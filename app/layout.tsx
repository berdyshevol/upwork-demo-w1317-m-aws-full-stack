import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import Header from '@/components/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'LinguaMatch — Book a trial language lesson',
  description: 'Find a language teacher, see their trial slots in your own timezone, and book in one click.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <Suspense fallback={<div className="h-[61px] border-b border-slate-200 bg-white" />}>
          <Header />
        </Suspense>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
          Demo marketplace · teacher profiles are seeded · your bookings are kept in a cookie in this browser only.
        </footer>
      </body>
    </html>
  );
}
