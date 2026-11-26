/**
 * Operations AI — STARTER VERSION.
 *
 * Everything here is wired to the real engine (chips, composer, simulated mic, gates,
 * recap buttons) so the whole week can be clicked through today. The cards are
 * deliberately plain: M1 replaces `ThreadItem` with the designed cards in docs/SPEC.md §3
 * and adds the middle "live work" panel.
 */
import { useEffect, useRef } from 'react';
import { ArrowUp, Check, Loader2, Mic, Sparkles } from 'lucide-react';
import { ui, useDemo } from '../../../store/store';
import { runner } from '../../../engine/runner';
import { ALL_CHAPTERS } from '../../../workflows';
import type { AgentItem } from '../../../engine/types';

export function OperationsAI() {
  const items = useDemo((s) => s.agent.items);
  const composer = useDemo((s) => s.agent.composer);
  const listening = useDemo((s) => s.agent.listening);
  const status = useDemo((s) => s.story.status);
  const role = useDemo((s) => s.ui.role);
  const threadRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' });
  }, [items]);

  const name = role === 'fatima' ? 'Sister Fatima' : role === 'bilal' ? 'Brother Bilal' : 'Imam Kareem';

  return (
    <section className="card flex min-h-[640px] flex-col overflow-hidden" aria-label="Operations AI">
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-subtle p-gutter-md">
        {ALL_CHAPTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`pill cursor-pointer border-light-outline px-3 py-1.5 hover:border-light-primary ${c.kind === 'interrupt' ? 'bg-alert-red-tint text-alert-red' : 'bg-light-surface text-light-on-surface-muted'}`}
            onClick={() => runner.submit(c.prompt, 'chip')}
          >
            {c.dayShort !== 'Any' ? `${c.dayShort} · ` : ''}
            {c.title}
          </button>
        ))}
        <span className="ml-auto font-mono text-mono-sm text-light-on-surface-variant">status: {status}</span>
      </div>

      <div ref={threadRef} className="flex flex-1 flex-col gap-gutter-md overflow-y-auto bg-light-surface p-gutter-lg">
        <AgentBubble>
          As-Salaamu Alaikum {name}. I’m synced with the in-house database — 342 households, 6 validated prayer times and every campaign. What should we run today?
        </AgentBubble>
        {items.map((it) => (
          <ThreadItem key={it.id} it={it} />
        ))}
      </div>

      <form
        className="border-t border-light-outline-subtle bg-light-surface-card p-gutter-md"
        onSubmit={(e) => {
          e.preventDefault();
          runner.submit(composer, listening ? 'voice' : 'typed');
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-light-outline bg-light-surface py-1.5 pl-4 pr-1.5">
          <input
            className="min-w-0 flex-1 border-0 bg-transparent font-body text-body-md outline-none placeholder:text-light-on-surface-variant"
            placeholder={listening ? 'Listening…' : 'Tell Operations AI what you need…'}
            aria-label="Command Operations AI"
            value={composer}
            onChange={(e) => ui.setComposer(e.target.value)}
          />
          <button
            type="button"
            aria-label="Speak a command (simulated)"
            onClick={() => runner.listen()}
            className={`flex h-9 w-9 items-center justify-center rounded-full ${listening ? 'bg-warm-heritage-gold text-light-on-secondary' : 'text-light-primary hover:bg-light-surface-muted'}`}
          >
            {listening ? <Wave /> : <Mic size={18} />}
          </button>
          <button type="submit" aria-label="Send command" disabled={!composer.trim()} className="flex h-9 w-9 items-center justify-center rounded-full bg-light-primary text-light-on-primary disabled:opacity-40">
            <ArrowUp size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}

function Wave() {
  return (
    <span className="flex h-4 items-center gap-[3px]" aria-hidden="true">
      {[0, 150, 300, 450].map((d) => (
        <span key={d} className="h-full w-[3px] origin-center animate-wave rounded-full bg-current" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  );
}

function AgentBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-[88%] animate-rise self-start rounded-[16px_16px_16px_6px] border border-light-outline bg-light-surface-card px-gutter-md py-3">
      <p className="mb-1 flex items-center gap-1.5 text-label-sm uppercase text-gold-dark">
        <Sparkles size={12} className="text-warm-heritage-gold" /> Operations AI
      </p>
      <div className="font-body text-body-md">{children}</div>
    </div>
  );
}

/** Plain renderer for every AgentItem kind. M1: replace with the designed cards. */
function ThreadItem({ it }: { it: AgentItem }) {
  switch (it.kind) {
    case 'user':
      return <div className="max-w-[82%] animate-rise self-end rounded-[16px_16px_6px_16px] bg-light-primary px-gutter-md py-3 font-body text-body-md text-light-on-primary">{it.text}</div>;
    case 'note':
      return <AgentBubble>{it.text}</AgentBubble>;
    case 'blocked':
      return <div className="animate-rise rounded-md border border-alert-red-border bg-alert-red-tint p-3 text-label-md text-alert-red">{it.text}</div>;
    case 'plan':
      return (
        <DebugCard title={it.title}>
          {it.items.map((p) => (
            <p key={p.label} className="flex items-start gap-2 text-body-sm">
              {p.status === 'done' ? <Check size={14} className="mt-0.5 text-success" /> : p.status === 'running' ? <Loader2 size={14} className="mt-0.5 animate-spin" /> : <span className="w-3.5" />}
              <span>
                <b className="font-semibold">{p.label}</b>
                {p.status === 'done' && <span className="text-light-on-surface-variant"> — {p.result}</span>}
              </span>
            </p>
          ))}
        </DebugCard>
      );
    case 'ask':
      return (
        <DebugCard title={it.question}>
          <div className="flex flex-wrap gap-2">
            {it.options.map((o) => (
              <button key={o.id} type="button" disabled={!!it.answeredId} className="btn-secondary btn-sm" onClick={() => runner.answer(it.id, o.id)}>
                {it.answeredId === o.id && <Check size={14} />} {o.label}
              </button>
            ))}
          </div>
        </DebugCard>
      );
    case 'package':
      return (
        <DebugCard title={`${it.spec.title}${it.version > 1 ? ` · v${it.version}` : ''}`}>
          <p className="text-body-sm text-light-on-surface-variant">{it.spec.summary}</p>
          {it.spec.banner && (
            <p className="rounded-md bg-light-primary p-3 text-body-sm text-pure-white">
              <b>{it.spec.banner.title}</b> — {it.spec.banner.subtitle} · {it.spec.banner.details} · {it.spec.banner.footer} <i>({it.spec.banner.variant})</i>
            </p>
          )}
          {it.spec.diff?.map((d) => (
            <p key={d.label} className="text-body-sm">
              {d.label}: <s>{d.before}</s> → <b>{d.after}</b>
            </p>
          ))}
          {it.spec.sms && <p className="rounded-md bg-light-surface-muted p-3 text-body-sm">{it.spec.sms.text}</p>}
          <button type="button" disabled={it.status === 'approved'} className="btn-primary btn-sm self-start" onClick={() => runner.approve(it.id)}>
            {it.status === 'approved' ? 'Approved ✓' : it.spec.approveLabel}
          </button>
        </DebugCard>
      );
    case 'exec':
      return (
        <DebugCard title={it.title}>
          {it.tasks.map((t) => (
            <p key={t.label} className="flex items-center gap-2 text-body-sm">
              {t.status === 'done' ? <Check size={14} className="text-success" /> : t.status === 'running' ? <Loader2 size={14} className="animate-spin" /> : <span className="w-3.5" />}
              {t.label}
              {t.total ? <span className="font-mono text-mono-sm text-light-on-surface-variant">{t.progress}/{t.total}</span> : null}
            </p>
          ))}
        </DebugCard>
      );
    case 'stream':
      return (
        <DebugCard title={`${it.title}${it.done ? '' : ' · live'}`}>
          {it.entries.map((e) => (
            <p key={e.id} className="text-body-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">{e.at}</span> {e.bulk ? <b>{e.bulk.label}</b> : <><b>{e.from}:</b> “{e.text}”{e.agent && <span className="text-success"> → {e.agent}</span>}</>}
            </p>
          ))}
        </DebugCard>
      );
    case 'escalation':
      return (
        <DebugCard title={`Needs you · ${it.from}`}>
          <p className="text-body-sm">{it.question}</p>
          <div className="flex gap-2">
            {it.options.map((o) => (
              <button key={o.id} type="button" disabled={!!it.decidedId} className="btn-secondary btn-sm" onClick={() => runner.decide(it.id, o.id)}>
                {it.decidedId === o.id && <Check size={14} />} {o.label}
              </button>
            ))}
          </div>
        </DebugCard>
      );
    case 'recap':
      return (
        <DebugCard title={it.spec.title}>
          <div className="flex flex-wrap gap-2">
            {it.spec.stats.map((st) => (
              <span key={st.label} className="pill-em">
                {st.label}: {st.value}
              </span>
            ))}
          </div>
          {it.spec.bullets.map((b) => (
            <p key={b} className="text-body-sm">• {b}</p>
          ))}
          <div className="flex flex-wrap gap-2">
            {it.spec.actions.map((a) => (
              <button key={a.id} type="button" disabled={it.doneActions.includes(a.id)} className={a.primary ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => runner.recapAction(it.id, a.id)}>
                {a.label}
              </button>
            ))}
          </div>
        </DebugCard>
      );
  }
}

function DebugCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="card flex w-full shrink-0 animate-rise flex-col gap-2 p-gutter-md">
      <h3 className="font-headline text-title-md">{title}</h3>
      {children}
    </article>
  );
}
