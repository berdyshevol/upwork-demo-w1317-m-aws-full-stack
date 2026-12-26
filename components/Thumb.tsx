import type { Teacher } from '@/lib/teachers';

/** Intro-video thumbnail (no video hosting in the demo; the poster frame is drawn). */
export default function Thumb({ teacher, large = false }: { teacher: Teacher; large?: boolean }) {
  const initials = teacher.name.split(' ').map((p) => p[0]).join('');
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${large ? 'aspect-video rounded-xl' : 'aspect-video rounded-t-xl'}`}
      style={{ background: `linear-gradient(135deg, ${teacher.thumb[0]}, ${teacher.thumb[1]})` }}
      aria-label={`${teacher.firstName}'s intro video thumbnail`}
      role="img"
    >
      <span className={`font-bold text-white/25 ${large ? 'text-8xl' : 'text-6xl'}`}>{initials}</span>
      <span className="absolute grid h-12 w-12 place-items-center rounded-full bg-white/90 shadow-lg">
        <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-slate-900" aria-hidden><path d="M8 5v14l11-7z" /></svg>
      </span>
      <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">{teacher.videoLength}</span>
      <span className="absolute left-2 top-2 rounded bg-black/40 px-1.5 py-0.5 text-xs text-white">{teacher.languages.join(' · ')}</span>
    </div>
  );
}
