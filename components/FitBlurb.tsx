'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BYOK_HINT, PROVIDERS, loadByok, type ByokConfig } from '@/lib/byok';
import { buildPrompt, cleanGoal, fallbackBlurb, MAX_GOAL } from '@/lib/match';
import type { Teacher } from '@/lib/teachers';
import { Button, Card } from './ui';
import { setQueryParam } from './useVisitorTz';

type Result = { text: string; source: string; hint?: boolean; note?: string };
const POLL_MS = 2000;
const MAX_WAIT_MS = 3 * 60 * 1000;
const SHARED_MSG = "Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.";

export default function FitBlurb({ teacher }: { teacher: Teacher }) {
  const params = useSearchParams();
  const [goal, setGoal] = useState(() => params.get('goal')?.slice(0, MAX_GOAL) ?? '');
  const [cfg, setCfg] = useState<ByokConfig | null>(null);
  const [loading, setLoading] = useState<null | 'byok' | 'shared'>(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const run = useRef(0);

  useEffect(() => { setCfg(loadByok()); }, []);
  useEffect(() => () => { run.current++; }, []);

  const providerLabel = (c: ByokConfig) => (c.provider === 'mock' ? 'Mock' : PROVIDERS.find((p) => p.id === c.provider)?.label ?? c.provider);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const g = cleanGoal(goal);
    if (!g) return;
    const myRun = ++run.current;
    setQueryParam('goal', g);
    setResult(null);
    const fallback = fallbackBlurb(teacher, g);
    const key = loadByok();
    setCfg(key);

    if (key) {
      setLoading('byok');
      try {
        const { generateWithByok } = await import('@/lib/llm');
        const text = await generateWithByok(key, buildPrompt(teacher, g), () =>
          `${teacher.firstName} fits your goal to "${g}": ${fallback}`);
        if (myRun !== run.current) return;
        setResult({ text: text || fallback, source: `Your key · ${providerLabel(key)} ${key.model}` });
      } catch {
        if (myRun !== run.current) return;
        setResult({ text: fallback, source: 'Standard match note', note: `${providerLabel(key)} did not accept the request with your saved key — check it in Settings.` });
      } finally {
        if (myRun === run.current) setLoading(null);
      }
      return;
    }

    // No key: our server route queues the job on the shared endpoint (if configured).
    setLoading('shared');
    setElapsed(0);
    try {
      const res = await fetch('/api/match', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ teacherId: teacher.id, goal: g }),
      });
      const data = (await res.json()) as { mode: string; id?: string; blurb?: string; message?: string };
      if (myRun !== run.current) return;
      const seeded = data.blurb ?? fallback;
      if (data.mode !== 'queued' || !data.id) {
        setResult({ text: seeded, source: 'Standard match note', hint: true, note: data.message });
        return;
      }
      const started = Date.now();
      while (Date.now() - started < MAX_WAIT_MS) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        if (myRun !== run.current) return;
        setElapsed(Math.round((Date.now() - started) / 1000));
        const job = (await (await fetch(`/api/match/${data.id}`, { cache: 'no-store' })).json()) as { status: string; response?: string; error?: string };
        if (myRun !== run.current) return;
        if (job.status === 'running') continue;
        if (job.status === 'done' && job.response) {
          setResult({ text: job.response, source: "Shared demo AI (author's key)" });
        } else {
          setResult({ text: seeded, source: 'Standard match note', hint: true, note: 'The shared AI could not answer this time.' });
        }
        return;
      }
      setResult({ text: seeded, source: 'Standard match note', hint: true, note: 'The shared AI took longer than 3 minutes, so here is our standard match note. Try again later or add your own key.' });
    } catch {
      if (myRun === run.current) setResult({ text: fallback, source: 'Standard match note', hint: true });
    } finally {
      if (myRun === run.current) setLoading(null);
    }
  }

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg font-semibold">Does {teacher.firstName} fit you?</h2>
      <p className="mt-1 text-sm text-slate-500">Tell us your goal in a few words and get a one-line AI match note.</p>
      <form onSubmit={ask} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="goal" className="sr-only">Your learning goal</label>
        <input
          id="goal"
          value={goal}
          maxLength={MAX_GOAL}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g. I want to prep for a trip to Mexico"
          className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <Button type="submit" disabled={!goal.trim() || loading !== null}>Why this teacher?</Button>
      </form>
      <p className="mt-2 text-xs text-slate-400">
        {cfg ? `Using your ${providerLabel(cfg)} key (${cfg.model}) — calls go straight from your browser to the provider.` : 'No key saved: uses the slower shared demo AI when available. Your own key in Settings is instant.'}
      </p>

      {loading && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          <span>{loading === 'byok' ? 'Asking your AI provider…' : <>{SHARED_MSG}{elapsed > 0 && ` (${elapsed}s)`}</>}</span>
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-lg border border-brand-100 bg-brand-50 p-4">
          <p data-testid="fit-blurb" className="text-slate-800">{result.text}</p>
          <p data-testid="fit-source" className="mt-2 text-xs text-slate-500">{result.source}</p>
          {result.note && <p className="mt-2 text-xs text-amber-700">{result.note}</p>}
          {result.hint && (
            <p className="mt-2 text-xs text-slate-600">
              <Link href="/settings" className="font-medium text-brand-700 underline">{BYOK_HINT}</Link>
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
