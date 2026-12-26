import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import FitBlurb from '@/components/FitBlurb';
import SlotPicker from '@/components/SlotPicker';
import Thumb from '@/components/Thumb';
import { Badge, Card } from '@/components/ui';
import { readState } from '@/lib/store';
import { getTeacher, getTrialSlots } from '@/lib/teachers';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const t = getTeacher((await params).id);
  return { title: t ? `${t.name} — LinguaMatch trial lesson` : 'Teacher not found' };
}

export default async function TeacherPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = getTeacher(id);
  if (!teacher) notFound();
  const slots = getTrialSlots(teacher);
  const { bookings } = await readState();
  const existing = bookings.find((b) => b.teacherId === teacher.id) ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6">
        <Link href="/" className="text-sm text-brand-600 hover:underline">← All teachers</Link>
        <Card className="overflow-hidden p-4 sm:p-6">
          <Thumb teacher={teacher} large />
          <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{teacher.name}</h1>
              <p className="text-sm text-slate-500">{teacher.city} · teaches {teacher.languages.join(' & ')}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold">${teacher.pricePerHour}<span className="text-sm font-normal text-slate-500">/hr</span></p>
              <p className="text-sm text-amber-600">★ {teacher.rating.toFixed(1)} <span className="text-slate-500">({teacher.reviews} reviews)</span></p>
            </div>
          </div>
          <p className="mt-4 font-medium text-slate-800">{teacher.headline}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{teacher.bio}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {teacher.specialties.map((s) => <Badge key={s}>{s}</Badge>)}
          </div>
        </Card>
        <Suspense fallback={null}>
          <FitBlurb teacher={teacher} />
        </Suspense>
      </div>
      <Suspense fallback={<Card className="p-6 text-slate-500">Loading slots…</Card>}>
        <SlotPicker teacher={teacher} slots={slots} existing={existing} />
      </Suspense>
    </div>
  );
}
