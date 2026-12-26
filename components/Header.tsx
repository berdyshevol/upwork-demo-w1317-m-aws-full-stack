'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMMON_ZONES } from '@/lib/time';
import { useVisitorTz, withTz } from './useVisitorTz';
import { cn, Select } from './ui';

export default function Header() {
  const { tz, setTz } = useVisitorTz();
  const path = usePathname();
  const zones = tz && !COMMON_ZONES.includes(tz) ? [tz, ...COMMON_ZONES] : COMMON_ZONES;
  const nav = [
    { href: '/', label: 'Find a teacher' },
    { href: '/bookings', label: 'My Bookings' },
    { href: '/settings', label: 'AI Settings' },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link href={withTz('/', tz)} className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">LM</span>
          LinguaMatch
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={withTz(n.href, tz)}
              className={cn('rounded-md px-3 py-1.5', path === n.href || (n.href !== '/' && path.startsWith(n.href)) ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-100')}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          <label htmlFor="tz-select" className="shrink-0 text-xs font-medium text-slate-500">Your timezone</label>
          <Select
            id="tz-select"
            className="sm:w-56"
            value={tz ?? ''}
            disabled={!tz}
            onChange={(e) => setTz(e.target.value)}
          >
            {!tz && <option value="">Detecting…</option>}
            {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
          </Select>
        </div>
      </div>
    </header>
  );
}
