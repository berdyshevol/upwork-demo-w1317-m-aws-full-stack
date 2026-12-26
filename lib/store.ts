import { cookies } from 'next/headers';

/**
 * Visitor-written state lives in the visitor's cookie (ADR 0001): serverless
 * instances share no memory, so nothing the visitor does is kept on the server.
 */
const COOKIE = 'lm-bookings';
const MAX_BOOKINGS = 10;

export interface Booking {
  ref: string;
  teacherId: string;
  /** Absolute instant, ISO with the teacher's offset. */
  slotIso: string;
  visitorTimezone: string;
  bookedAt: string;
}

export interface DemoState {
  bookings: Booking[];
  nextRef: number;
}

const EMPTY: DemoState = { bookings: [], nextRef: 1001 };

export async function readState(): Promise<DemoState> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<DemoState>;
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      nextRef: typeof parsed.nextRef === 'number' ? parsed.nextRef : EMPTY.nextRef,
    };
  } catch {
    return EMPTY;
  }
}

/** Only from a server action or route handler. */
export async function writeState(next: DemoState): Promise<void> {
  (await cookies()).set(COOKIE, encodeURIComponent(JSON.stringify({
    bookings: next.bookings.slice(-MAX_BOOKINGS),
    nextRef: next.nextRef,
  })), { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
}
