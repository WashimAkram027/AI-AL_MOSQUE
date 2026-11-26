import { Hammer } from 'lucide-react';

/** Marks a surface that Claude Code still needs to build. Remove once the real screen exists. */
export function Placeholder({ area, spec, milestone, dark }: { area: string; spec: string; milestone: string; dark?: boolean }) {
  return (
    <div className={`flex min-h-[70vh] items-center justify-center p-gutter-xl ${dark ? 'bg-deep-emerald-tv' : ''}`}>
      <div className="card max-w-lg overflow-hidden">
        <div className="card-accent" />
        <div className="flex flex-col items-center gap-3 p-gutter-xl text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-md bg-gold-tint text-gold-dark">
            <Hammer size={22} />
          </span>
          <span className="pill-gold">To build · {milestone}</span>
          <h1 className="font-headline text-headline-md">{area}</h1>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">{spec}</p>
        </div>
      </div>
    </div>
  );
}
