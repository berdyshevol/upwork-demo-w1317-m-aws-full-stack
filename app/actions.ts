'use server';

import { revalidatePath } from 'next/cache';
import { readState, writeState, type Booking } from '@/lib/store';
import { getTeacher, isOfferedSlot } from '@/lib/teachers';
import { isValidZone } from '@/lib/time';

export type BookResult = { ok: true; booking: Booking } | { ok: false; message: string };

export async function bookTrial(teacherId: string, slotIso: string, visitorTimezone: string): Promise<BookResult> {
  const teacher = getTeacher(teacherId);
  if (!teacher) return { ok: false, message: 'That teacher is no longer listed.' };
  if (!isOfferedSlot(teacher, slotIso)) return { ok: false, message: 'That slot is no longer available — pick another.' };
  const tz = isValidZone(visitorTimezone) ? visitorTimezone : 'UTC';

  const state = await readState();
  const booking: Booking = {
    ref: `LM-${state.nextRef}`,
    teacherId,
    slotIso,
    visitorTimezone: tz,
    bookedAt: new Date().toISOString(),
  };
  // One trial per teacher: booking again replaces the previous trial with them.
  await writeState({
    bookings: [...state.bookings.filter((b) => b.teacherId !== teacherId), booking],
    nextRef: state.nextRef + 1,
  });
  revalidatePath('/bookings');
  revalidatePath(`/teacher/${teacherId}`);
  return { ok: true, booking };
}
