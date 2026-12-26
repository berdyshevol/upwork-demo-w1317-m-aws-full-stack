'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LANGUAGES, SPECIALTIES, TEACHERS } from '@/lib/teachers';
import { formatInZone } from '@/lib/time';
import Thumb from './Thumb';
import { Badge, Button, Card, Select } from './ui';
import { setQueryParam, useVisitorTz, withTz } from './useVisitorTz';

export default function Marketplace({ nextSlots }: { nextSlots: Record<string, string> }) {
  const params = useSearchParams();
  const { tz } = useVisitorTz();
  const [lang, setLang] = useState(() => (LANGUAGES.includes(params.get('lang') ?? '') ? params.get('lang')! : ''));
  const [spec, setSpec] = useState(() => (SPECIALTIES.includes(params.get('spec') as never) ? params.get('spec')! : ''));

  const list = useMemo(
    () => TEACHERS.filter((t) => (!lang || t.languages.includes(lang)) && (!spec || t.specialties.includes(spec as never))),
    [lang, spec],
  );

  const update = (key: 'lang' | 'spec', value: string) => {
    if (key === 'lang') setLang(value); else setSpec(value);
    setQueryParam(key, value || null);
  };

  return (
    <div>
      <Card className="mb-6 grid gap-4 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="f-lang" className="mb-1 block text-xs font-medium text-slate-500">Language</label>
          <Select id="f-lang" value={lang} onChange={(e) => update('lang', e.target.value)}>
            <option value="">All languages</option>
            {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="f-spec" className="mb-1 block text-xs font-medium text-slate-500">Specialty</label>
          <Select id="f-spec" value={spec} onChange={(e) => update('spec', e.target.value)}>
            <option value="">All specialties</option>
            {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <p className="text-sm text-slate-500" aria-live="polite">{list.length} of {TEACHERS.length} teachers</p>
      </Card>

      {list.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium text-slate-800">No teachers match {lang || 'any language'} → {spec || 'any specialty'}.</p>
          <p className="mt-1 text-sm text-slate-500">Try a different specialty, or browse everyone.</p>
          <Button variant="outline" className="mt-4" onClick={() => { update('lang', ''); update('spec', ''); }}>Clear filters</Button>
        </Card>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((t) => (
            <li key={t.id}>
              <Card data-testid="teacher-card" className="flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md">
                <Link href={withTz(`/teacher/${t.id}`, tz)} className="flex h-full flex-col">
                  <Thumb teacher={t} />
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-slate-900">{t.name}</h2>
                      <span className="shrink-0 text-sm font-medium text-amber-600">★ {t.rating.toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-slate-500">{t.languages.join(', ')} · {t.city}</p>
                    <p className="line-clamp-2 text-sm text-slate-600">{t.headline}</p>
                    <div className="flex flex-wrap gap-1">
                      {t.specialties.map((s) => <Badge key={s} className={s === spec ? 'bg-brand-100 text-brand-700' : ''}>{s}</Badge>)}
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-2 text-sm">
                      <span><strong className="text-slate-900">${t.pricePerHour}</strong><span className="text-slate-500">/hr</span></span>
                      <span className="text-right text-xs text-slate-500">
                        Next trial<br />
                        <span className="font-medium text-slate-700">{tz && nextSlots[t.id] ? formatInZone(nextSlots[t.id], tz) : '…'}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
