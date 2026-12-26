import { Suspense } from 'react';
import Marketplace from '@/components/Marketplace';
import { TEACHERS, getTrialSlots } from '@/lib/teachers';

export const dynamic = 'force-dynamic';

export default function Home() {
  const nextSlots = Object.fromEntries(TEACHERS.map((t) => [t.id, getTrialSlots(t)[0]]));
  return (
    <>
      <section className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Find your language teacher</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Filter by language and specialty, see every trial slot in <strong>your</strong> timezone, and ask our AI why a teacher fits your goal.
        </p>
      </section>
      <Suspense fallback={<p className="text-slate-500">Loading teachers…</p>}>
        <Marketplace nextSlots={nextSlots} />
      </Suspense>
    </>
  );
}
