import { NextResponse } from 'next/server';
import { getTeacher } from '@/lib/teachers';
import { buildPrompt, cleanGoal, fallbackBlurb } from '@/lib/match';

export const dynamic = 'force-dynamic';

/**
 * Keyless path. Queues a job on the author's shared endpoint (DEMO_LLM_URL) and
 * returns its id; the browser then polls /api/match/[id]. If the endpoint is not
 * configured or refuses, the seeded fallback blurb is returned — never an error.
 */
export async function POST(req: Request) {
  let body: { teacherId?: string; goal?: string } = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const teacher = getTeacher(String(body.teacherId ?? ''));
  const goal = cleanGoal(String(body.goal ?? ''));
  if (!teacher || !goal) return NextResponse.json({ mode: 'invalid', message: 'Tell us your goal first.' }, { status: 400 });

  const fallback = fallbackBlurb(teacher, goal);
  const base = process.env.DEMO_LLM_URL;
  if (!base) return NextResponse.json({ mode: 'fallback', blurb: fallback });

  try {
    const created = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: buildPrompt(teacher, goal), profile: 'simple' }),
      cache: 'no-store',
    });
    if (created.status === 429) {
      return NextResponse.json({ mode: 'busy', blurb: fallback, message: 'The shared AI is busy right now — retry in a minute, or add your own key for instant replies.' });
    }
    if (!created.ok) return NextResponse.json({ mode: 'fallback', blurb: fallback, shared: true });
    const { id } = (await created.json()) as { id?: number | string };
    if (id === undefined || id === null) return NextResponse.json({ mode: 'fallback', blurb: fallback, shared: true });
    return NextResponse.json({ mode: 'queued', id: String(id), blurb: fallback });
  } catch {
    return NextResponse.json({ mode: 'fallback', blurb: fallback, shared: true });
  }
}
