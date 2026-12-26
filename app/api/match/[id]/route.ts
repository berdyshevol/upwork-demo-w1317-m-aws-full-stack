import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** One poll of a shared-endpoint job. The browser repeats this, bounded to ~3 minutes. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const base = process.env.DEMO_LLM_URL;
  if (!base || !/^[\w-]{1,64}$/.test(id)) return NextResponse.json({ status: 'error', error: 'Shared AI is not available.' });
  try {
    const res = await fetch(`${base}/${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (res.status === 429) return NextResponse.json({ status: 'running' });
    if (!res.ok) return NextResponse.json({ status: 'error', error: `Shared AI returned ${res.status}.` });
    const job = (await res.json()) as { status?: string; response?: string; error?: string };
    if (job.status === 'running' || job.status === 'queued' || job.status === 'pending') return NextResponse.json({ status: 'running' });
    if (job.status === 'done' && typeof job.response === 'string') {
      return NextResponse.json({ status: 'done', response: job.response.trim().replace(/^"|"$/g, '') });
    }
    return NextResponse.json({ status: 'error', error: job.error ?? 'The shared AI could not answer.' });
  } catch {
    return NextResponse.json({ status: 'error', error: 'Could not reach the shared AI.' });
  }
}
