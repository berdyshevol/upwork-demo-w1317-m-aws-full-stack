import { DateTime } from 'luxon';

export type Specialty = 'Conversational' | 'Travel' | 'Business' | 'Exam prep' | 'Beginners' | 'Kids' | 'Grammar';

export interface Teacher {
  id: string;
  name: string;
  firstName: string;
  languages: string[];
  specialties: Specialty[];
  pricePerHour: number;
  rating: number;
  reviews: number;
  homeTimezone: string;
  city: string;
  headline: string;
  bio: string;
  /** Recurring teacher-local trial hours (24h), offered on the listed day offsets. */
  slotHours: number[];
  slotDays: number[];
  /** Gradient for the intro-video thumbnail. */
  thumb: [string, string];
  videoLength: string;
}

/** Read-only seed catalogue. Never written to at runtime. */
export const TEACHERS: Teacher[] = [
  {
    id: 'lucia-fernandez', name: 'Lucía Fernández', firstName: 'Lucía',
    languages: ['Spanish'], specialties: ['Conversational', 'Travel', 'Beginners'],
    pricePerHour: 28, rating: 4.9, reviews: 312,
    homeTimezone: 'Europe/Madrid', city: 'Madrid, Spain',
    headline: 'Speak real Spanish from lesson one — cafés, trains and small talk.',
    bio: 'Former tour guide in Madrid and Seville. I build lessons around the situations you will actually face: ordering food, asking for directions, chatting with locals. Lots of speaking, minimal grammar drills.',
    slotHours: [16, 18, 20], slotDays: [1, 2, 4, 5],
    thumb: ['#f97316', '#e11d48'], videoLength: '1:42',
  },
  {
    id: 'mateo-rojas', name: 'Mateo Rojas', firstName: 'Mateo',
    languages: ['Spanish', 'Portuguese'], specialties: ['Business', 'Exam prep'],
    pricePerHour: 34, rating: 4.8, reviews: 187,
    homeTimezone: 'America/Bogota', city: 'Bogotá, Colombia',
    headline: 'Business Spanish and DELE B2/C1 preparation with a former examiner.',
    bio: 'Twelve years teaching professionals in Latin America. I prepare students for DELE exams and for negotiations, presentations and emails in Spanish or Portuguese.',
    slotHours: [7, 12, 19], slotDays: [1, 3, 4, 6],
    thumb: ['#0ea5e9', '#4f46e5'], videoLength: '2:05',
  },
  {
    id: 'camille-laurent', name: 'Camille Laurent', firstName: 'Camille',
    languages: ['French'], specialties: ['Conversational', 'Exam prep', 'Grammar'],
    pricePerHour: 31, rating: 4.9, reviews: 254,
    homeTimezone: 'Europe/Paris', city: 'Lyon, France',
    headline: 'Confident spoken French and DELF/DALF prep, with clear grammar maps.',
    bio: 'I help intermediate learners break through the plateau: we talk about what interests you, and I turn your recurring mistakes into short, visual grammar notes.',
    slotHours: [9, 15, 19], slotDays: [1, 2, 3, 5],
    thumb: ['#6366f1', '#a855f7'], videoLength: '1:28',
  },
  {
    id: 'kenji-watanabe', name: 'Kenji Watanabe', firstName: 'Kenji',
    languages: ['Japanese', 'English'], specialties: ['Beginners', 'Exam prep', 'Travel'],
    pricePerHour: 30, rating: 4.7, reviews: 143,
    homeTimezone: 'Asia/Tokyo', city: 'Osaka, Japan',
    headline: 'Japanese from zero: kana in a week, travel phrases in a month, JLPT N5–N3.',
    bio: 'Bilingual teacher who learned English as an adult, so I know what is hard. Structured beginner path with spaced-repetition homework and anime-free real-life dialogues.',
    slotHours: [8, 21, 23], slotDays: [1, 2, 3, 6],
    thumb: ['#ef4444', '#f59e0b'], videoLength: '2:16',
  },
  {
    id: 'amara-okafor', name: 'Amara Okafor', firstName: 'Amara',
    languages: ['English'], specialties: ['Business', 'Exam prep', 'Conversational'],
    pricePerHour: 25, rating: 4.8, reviews: 401,
    homeTimezone: 'Africa/Lagos', city: 'Lagos, Nigeria',
    headline: 'IELTS 7+ and interview-ready business English, coached by an ex-recruiter.',
    bio: 'I spent six years hiring for multinational firms. Now I coach learners for IELTS speaking, job interviews and confident meetings in English.',
    slotHours: [10, 14, 18], slotDays: [1, 2, 3, 4, 5],
    thumb: ['#10b981', '#0d9488'], videoLength: '1:51',
  },
  {
    id: 'sofia-rossi', name: 'Sofia Rossi', firstName: 'Sofia',
    languages: ['Italian', 'Spanish'], specialties: ['Kids', 'Conversational', 'Beginners'],
    pricePerHour: 24, rating: 4.9, reviews: 98,
    homeTimezone: 'Europe/Rome', city: 'Bologna, Italy',
    headline: 'Playful Italian and Spanish for kids 6–14, and relaxed chats for adults.',
    bio: 'Primary-school teacher by training. Games, songs and short stories for children; slow, friendly conversation practice for adult beginners.',
    slotHours: [15, 17], slotDays: [1, 2, 4, 6],
    thumb: ['#22c55e', '#84cc16'], videoLength: '1:15',
  },
  {
    id: 'hannah-becker', name: 'Hannah Becker', firstName: 'Hannah',
    languages: ['German', 'English'], specialties: ['Business', 'Grammar', 'Beginners'],
    pricePerHour: 33, rating: 4.7, reviews: 166,
    homeTimezone: 'Europe/Berlin', city: 'Hamburg, Germany',
    headline: 'German that finally makes sense — cases, word order and workplace German.',
    bio: 'Engineer-turned-teacher. I explain German grammar like a system, then drill it in realistic workplace scenarios for people relocating to the DACH region.',
    slotHours: [8, 13, 18], slotDays: [1, 3, 5, 6],
    thumb: ['#334155', '#0f766e'], videoLength: '1:57',
  },
  {
    id: 'wei-chen', name: 'Wei Chen', firstName: 'Wei',
    languages: ['Mandarin'], specialties: ['Exam prep', 'Beginners', 'Business'],
    pricePerHour: 29, rating: 4.8, reviews: 221,
    homeTimezone: 'Asia/Shanghai', city: 'Hangzhou, China',
    headline: 'Tones, characters and HSK 1–4 with a patient, structured approach.',
    bio: 'Certified CTCSOL teacher. I start with pronunciation and tones so you sound natural, then build vocabulary toward HSK or business Mandarin.',
    slotHours: [9, 20, 22], slotDays: [1, 2, 4, 5],
    thumb: ['#dc2626', '#9333ea'], videoLength: '2:31',
  },
];

export const LANGUAGES = Array.from(new Set(TEACHERS.flatMap((t) => t.languages))).sort();
export const SPECIALTIES: Specialty[] = ['Conversational', 'Travel', 'Business', 'Exam prep', 'Beginners', 'Kids', 'Grammar'];

export function getTeacher(id: string): Teacher | undefined {
  return TEACHERS.find((t) => t.id === id);
}

/**
 * Open trial slots as ISO strings in the teacher's home timezone (with offset),
 * e.g. "2026-12-27T16:00:00.000+01:00". Generated from the teacher's recurring
 * hours so the demo always shows upcoming dates. DST is handled by Luxon: the
 * hour stays fixed in the teacher's wall clock.
 */
export function getTrialSlots(teacher: Teacher, now: DateTime = DateTime.now()): string[] {
  const base = now.setZone(teacher.homeTimezone).startOf('day');
  const slots: string[] = [];
  for (const d of teacher.slotDays) {
    for (const h of teacher.slotHours) {
      const dt = base.plus({ days: d }).set({ hour: h, minute: 0, second: 0, millisecond: 0 });
      if (dt.isValid) slots.push(dt.toISO()!);
    }
  }
  return slots;
}

/** True if `iso` is one of the teacher's offered slots (today's or yesterday's generation). */
export function isOfferedSlot(teacher: Teacher, iso: string): boolean {
  const target = DateTime.fromISO(iso, { setZone: true });
  if (!target.isValid) return false;
  const now = DateTime.now();
  return [now, now.minus({ days: 1 })].some((n) =>
    getTrialSlots(teacher, n).some((s) => DateTime.fromISO(s).toMillis() === target.toMillis()),
  );
}
