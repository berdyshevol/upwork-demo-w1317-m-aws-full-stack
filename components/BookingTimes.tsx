'use client';

import { formatInZone } from '@/lib/time';
import { useVisitorTz } from './useVisitorTz';

export default function BookingTimes({ slotIso, bookedTz, teacherTz, teacherName }: { slotIso: string; bookedTz: string; teacherTz: string; teacherName: string }) {
  const { tz } = useVisitorTz();
  const pretty = (z: string) => z.replace(/_/g, ' ');
  return (
    <dl className="mt-3 space-y-1 text-sm">
      <div><dt className="inline text-slate-500">Your time: </dt><dd className="inline font-semibold">{formatInZone(slotIso, bookedTz)} ({pretty(bookedTz)})</dd></div>
      {tz && tz !== bookedTz && (
        <div><dt className="inline text-slate-500">In {pretty(tz)}: </dt><dd className="inline">{formatInZone(slotIso, tz)}</dd></div>
      )}
      <div><dt className="inline text-slate-500">{teacherName}&apos;s time: </dt><dd className="inline">{formatInZone(slotIso, teacherTz)} ({pretty(teacherTz)})</dd></div>
    </dl>
  );
}
