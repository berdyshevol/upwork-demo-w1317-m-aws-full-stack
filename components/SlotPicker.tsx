'use client';

import Link from 'next/link';
import { useMemo, useState, useTransition } from 'react';
import { DateTime } from 'luxon';
import { bookTrial } from '@/app/actions';
import type { Booking } from '@/lib/store';
import type { Teacher } from '@/lib/teachers';
import { formatInZone, zoneAbbrev, zoneCity } from '@/lib/time';
import { Button, Card, cn } from './ui';
import { useVisitorTz, withTz } from './useVisitorTz';

export default function SlotPicker({ teacher, slots, existing }: { teacher: Teacher; slots: string[]; existing: Booking | null }) {
  const { tz } = useVisitorTz();
  const [selected, setSelected] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const booked = confirmed ?? existing;

  const groups = useMemo(() => {
    if (!tz) return [];
    const map = new Map<string, string[]>();
    for (const s of slots) {
      const day = DateTime.fromISO(s, { setZone: true }).setZone(tz).setLocale('en-US').toFormat('cccc, LLLL d');
      map.set(day, [...(map.get(day) ?? []), s]);
    }
    return Array.from(map.entries());
  }, [slots, tz]);

  const book = () => {
    if (!selected || !tz) return;
    setMessage(null);
    start(async () => {
      const res = await bookTrial(teacher.id, selected, tz);
      if (res.ok) { setConfirmed(res.booking); setSelected(null); }
      else setMessage(res.message);
    });
  };

  return (
    <Card className="h-fit p-4 sm:p-6 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold">Book a free 30-min trial</h2>
      <p className="mt-1 text-sm text-slate-500">
        Times shown in <strong className="text-slate-700">{tz ? `${zoneCity(tz)} (${zoneAbbrev(slots[0] ?? DateTime.now().toISO()!, tz)})` : 'your timezone'}</strong>.
        {' '}{teacher.firstName} teaches from {zoneCity(teacher.homeTimezone)}.
      </p>

      {confirmed && tz && (
        <div data-testid="booking-confirmation" role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <p className="font-semibold text-emerald-800">Trial booked with {teacher.name} · Ref {confirmed.ref}</p>
          <dl className="mt-2 space-y-1 text-emerald-900">
            <div><dt className="inline font-medium">Your time: </dt><dd className="inline">{formatInZone(confirmed.slotIso, confirmed.visitorTimezone)} ({confirmed.visitorTimezone.replace(/_/g, ' ')})</dd></div>
            <div><dt className="inline font-medium">{teacher.firstName}&apos;s time: </dt><dd className="inline">{formatInZone(confirmed.slotIso, teacher.homeTimezone)} ({teacher.homeTimezone.replace(/_/g, ' ')})</dd></div>
          </dl>
          <Link href={withTz('/bookings', tz)} className="mt-3 inline-block font-medium text-emerald-800 underline">View My Bookings →</Link>
        </div>
      )}

      {booked && !confirmed && tz && (
        <p data-testid="booked-banner" className="mt-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">
          You have a trial with {teacher.firstName} on <strong>{formatInZone(booked.slotIso, tz)}</strong>. Picking a new slot replaces it.
        </p>
      )}

      {!tz ? (
        <p className="mt-6 text-sm text-slate-500">Detecting your timezone…</p>
      ) : (
        <div className="mt-5 max-h-[28rem] space-y-4 overflow-y-auto pr-1">
          {groups.map(([day, daySlots]) => (
            <div key={day}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{day}</h3>
              <div className="grid gap-2">
                {daySlots.map((s) => {
                  const isSel = selected === s;
                  const isBooked = booked?.slotIso === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      data-testid="slot"
                      data-slot-iso={s}
                      aria-pressed={isSel}
                      onClick={() => setSelected(s)}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-left transition',
                        isSel ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-slate-400',
                        isBooked && 'border-emerald-400 bg-emerald-50',
                      )}
                    >
                      <span data-testid="slot-local" className="block text-sm font-semibold text-slate-900">{formatInZone(s, tz)}</span>
                      <span data-testid="slot-teacher" className="block text-xs text-slate-500">
                        {teacher.firstName}&apos;s time: {formatInZone(s, teacher.homeTimezone)} ({zoneCity(teacher.homeTimezone)})
                        {isBooked && <span className="ml-1 font-medium text-emerald-700">· booked</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {message && <p className="mt-3 text-sm text-amber-700">{message}</p>}
      <Button className="mt-5 w-full" disabled={!selected || pending} onClick={book}>
        {pending ? 'Booking…' : selected && tz ? `Book free trial · ${formatInZone(selected, tz)}` : 'Book free trial'}
      </Button>
      <p className="mt-2 text-center text-xs text-slate-400">No payment needed for the trial. Bookings are saved in this browser.</p>
    </Card>
  );
}
