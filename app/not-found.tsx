import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">Teacher not found</h1>
      <p className="mt-2 text-slate-500">This profile is not in the marketplace.</p>
      <Link href="/" className="mt-4 inline-block text-brand-600 underline">Back to all teachers</Link>
    </div>
  );
}
