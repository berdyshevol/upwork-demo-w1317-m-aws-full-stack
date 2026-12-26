import Link from 'next/link';
import { Suspense } from 'react';
import BookingTimes from '@/components/BookingTimes';
import Thumb from '@/components/Thumb';
import { Card } from '@/components/ui';
import { readState } from '@/lib/store';
import { getTeacher } from '@/lib/teachers';

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  const { bookings } = await readState();
  const rows = bookings
    .map((b) => ({ b, t: getTeacher(b.teacherId) }))
    .filter((r): r is { b: typeof r.b; t: NonNullable<typeof r.t> } => Boolean(r.t))
    .sort((x, y) => x.b.slotIso.localeCompare(y.b.slotIso));

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
      <p className="mt-2 text-sm text-slate-500">Your trial lessons are stored in a cookie in this browser — they survive reloads, and clearing cookies resets them.</p>

      {rows.length === 0 ? (
        <Card className="mt-6 p-10 text-center">
          <p className="font-medium text-slate-800">No trial lessons booked yet.</p>
          <p className="mt-1 text-sm text-slate-500">Pick a teacher, choose a slot in your timezone, and it will show up here.</p>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">Browse teachers</Link>
        </Card>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map(({ b, t }) => (
            <li key={b.ref}>
              <Card data-testid="booking-item" className="grid gap-4 p-4 sm:grid-cols-[180px_1fr]">
                <Thumb teacher={t} large />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link href={`/teacher/${t.id}?tz=${encodeURIComponent(b.visitorTimezone)}`} className="text-lg font-semibold hover:underline">{t.name}</Link>
                    <span className="text-xs text-slate-400">Ref {b.ref}</span>
                  </div>
                  <p className="text-sm text-slate-500">Free 30-min {t.languages[0]} trial</p>
                  <Suspense fallback={null}>
                    <BookingTimes slotIso={b.slotIso} bookedTz={b.visitorTimezone} teacherTz={t.homeTimezone} teacherName={t.firstName} />
                  </Suspense>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
