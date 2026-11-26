/**
 * Presenter controls (demo chrome, not product UI). Sticky at the top; can be hidden.
 * Spec: docs/SPEC.md §2.
 */
import clsx from 'clsx';
import { Check, ChevronUp, FastForward, Pause, Play, RotateCcw, SlidersHorizontal, Smartphone } from 'lucide-react';
import { ui, useDemo } from '../store/store';
import { runner } from '../engine/runner';
import { STORY_CHAPTERS } from '../workflows';
import type { Surface } from '../types';

const SURFACES: [Surface, string][] = [
  ['signin', '1. Role Sign-In'],
  ['admin', '2. Admin OS'],
  ['web', '3. Public Website'],
  ['tv', '4. Lobby TV (16:9)'],
  ['split', '5. Web ↔ TV'],
];

export function DemoBar() {
  const open = useDemo((s) => s.ui.demoBarOpen);
  const surface = useDemo((s) => s.ui.surface);
  const phones = useDemo((s) => s.ui.phonesOpen);
  const story = useDemo((s) => s.story);

  if (!open) {
    return (
      <button
        type="button"
        onClick={ui.toggleDemoBar}
        className="fixed bottom-4 left-4 z-[97] inline-flex items-center gap-2 rounded-full border border-warm-heritage-gold bg-demo-bar px-3.5 py-2 text-label-md text-gold-tint shadow-lift"
      >
        <SlidersHorizontal size={14} /> Demo Controls
      </button>
    );
  }

  return (
    <div className="sticky top-0 z-[70] flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-demo-bar px-4 py-2 text-[#EEF2F0]">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-label-sm uppercase tracking-[0.8px] text-warm-heritage-gold">
          <SlidersHorizontal size={14} /> Demo
        </span>
        <Segment>
          {SURFACES.map(([id, label]) => (
            <SegButton key={id} on={surface === id} onClick={() => ui.setSurface(id)}>
              {label}
            </SegButton>
          ))}
        </Segment>
        <Segment aria-label="Story timeline">
          {STORY_CHAPTERS.map((c) => {
            const done = story.completed.includes(c.id);
            const active = story.chapterId === c.id;
            return (
              <SegButton key={c.id} on={active} onClick={() => runner.jumpTo(c.id)} title={`Jump to ${c.dayLabel}: ${c.title}`}>
                {done && <Check size={12} />}
                {c.dayShort} · {c.title}
              </SegButton>
            );
          })}
        </Segment>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-mono-sm text-gold-tint" title="Story clock">
          {story.clock}
        </span>
        <DemoButton onClick={() => runner.togglePause()}>{story.paused ? <Play size={13} /> : <Pause size={13} />}{story.paused ? 'Play' : 'Pause'}</DemoButton>
        <DemoButton onClick={() => runner.setSpeed(story.speed === 1 ? 2 : story.speed === 2 ? 4 : 1)}>{story.speed}×</DemoButton>
        <DemoButton onClick={() => runner.skip()}>
          <FastForward size={13} /> Skip
        </DemoButton>
        <DemoButton onClick={ui.togglePhones} on={phones}>
          <Smartphone size={13} /> Phones
        </DemoButton>
        <DemoButton onClick={() => runner.reset()}>
          <RotateCcw size={13} /> Reset
        </DemoButton>
        <DemoButton onClick={ui.toggleDemoBar}>
          <ChevronUp size={13} /> Hide
        </DemoButton>
      </div>
    </div>
  );
}

function Segment({ children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="flex flex-wrap gap-0.5 rounded-[10px] bg-demo-bar-deep p-[3px]" {...rest}>
      {children}
    </div>
  );
}

function SegButton({ on, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={clsx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-label-md transition-colors duration-state-change',
        on ? 'bg-warm-heritage-gold text-light-on-secondary' : 'text-[#B9C6C2] hover:bg-[#26332F] hover:text-pure-white',
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

function DemoButton({ on, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) {
  return (
    <button
      type="button"
      className={clsx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-label-md transition-colors duration-state-change hover:border-warm-heritage-gold',
        on ? 'border-emerald-soft bg-light-primary' : 'border-light-on-surface-muted bg-[#26332F]',
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
