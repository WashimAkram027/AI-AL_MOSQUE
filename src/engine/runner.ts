/**
 * The workflow runner: plays Chapters into the store on a pausable virtual clock.
 *
 * Presenter-facing API (call these from components):
 *   runner.submit(text, via)        – composer send / chip / mic; routes to a chapter or a revision
 *   runner.listen()                 – simulated mic: "Listening…", then types the next prompt
 *   runner.answer(itemId, optionId) – answer an `ask` card
 *   runner.approve(itemId)          – approve a `package` card
 *   runner.decide(itemId, optionId) – resolve an `escalation` card
 *   runner.recapAction(itemId, id)  – a recap button
 *   runner.pause()/resume()/setSpeed(n)/skip()
 *   runner.jumpTo(chapterId)        – timeline chip (state = every earlier chapter folded)
 *   runner.reset()
 *
 * Gates (ask, package, open escalations) stop the run until the presenter acts.
 * Everything else is scheduled on virtual time: vt += realMs × speed, unless paused.
 */
import type { StoreApi } from 'zustand/vanilla';
import { demoStore, initialDemoState, type DemoState } from '../store/store';
import type { AgentItem, AgentNoteTone, Chapter, ChapterId, PackagePatch, PackageSpec, Reply, Step, StreamEntry } from './types';
import type { Effect } from '../types';
import { chapterById, matchChapter, STORY_CHAPTERS } from '../workflows';
import { decisionEffect, foldChapter, makeCtx, mergePackage, replyEffect, stateBefore, storyLabel, STORY_MIN_PER_VIRTUAL_SEC } from './fold';
import { notifyAdmin } from '../workflows/fx';

interface Task {
  due: number;
  seq: number;
  fn: () => void;
}

type Gate = { kind: 'ask' | 'package'; itemId: string } | { kind: 'escalations' } | null;

class Run {
  stepIx = -1;
  answers: Record<string, string> = {};
  pendingPatch?: PackagePatch;
  approved?: PackageSpec;
  gate: Gate = null;
  openEscalations = new Map<string, Reply>();
  streamItemId?: string;
  streamFinished = false;
  done = false;
  constructor(
    public ch: Chapter,
    public startVt: number,
  ) {}
}

export const FALLBACK =
  'I can run that once it’s wired up. In this demo try: “Friday Family Night is confirmed, create a banner and send the invitation”, “Maghrib Iqamah moves to 5:40 and Isha to 7:15”, “Ask our donors to sponsor Friday’s dinner”, or “Send a Janazah alert”.';

const mergePatch = (a?: PackagePatch, b?: PackagePatch): PackagePatch | undefined =>
  !a ? b : !b ? a : { ...a, ...b, banner: a.banner || b.banner ? { ...a.banner, ...b.banner } : undefined };

export class Runner {
  vt = 0;
  private q: Task[] = [];
  private seq = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private runs: Run[] = [];
  private itemSeq = 0;
  private micTimers: ReturnType<typeof setTimeout>[] = [];

  constructor(private store: StoreApi<DemoState> = demoStore) {}

  // ------------------------------------------------------------ scheduler
  /** Start the real-time driver (browser). Tests call `tick()` directly instead. */
  attach(intervalMs = 50) {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(intervalMs), intervalMs);
  }
  detach() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  tick(realMs: number) {
    const { paused, speed } = this.s.story;
    if (paused) return;
    this.vt += realMs * speed;
    this.drain();
    this.updateClock();
  }
  /** Fast-forward to the next gate (or the end of the chapter). */
  skip() {
    let guard = 0;
    while (this.q.length && guard++ < 10000) {
      this.sortQ();
      this.vt = Math.max(this.vt, this.q[0].due);
      this.drain();
    }
    this.updateClock();
  }
  private sortQ() {
    this.q.sort((a, b) => a.due - b.due || a.seq - b.seq);
  }
  private after(ms: number, fn: () => void) {
    this.q.push({ due: this.vt + ms, seq: ++this.seq, fn });
  }
  private drain() {
    for (let i = 0; i < 100000; i++) {
      this.sortQ();
      const t = this.q[0];
      if (!t || t.due > this.vt) return;
      this.q.shift();
      t.fn();
    }
  }

  // ------------------------------------------------------------ store helpers
  private get s() {
    return this.store.getState();
  }
  private set(p: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) {
    this.store.setState(p as Partial<DemoState>);
  }
  private nid(p = 'it') {
    return `${p}-${++this.itemSeq}`;
  }
  private push(item: AgentItem) {
    this.set((s) => ({ agent: { ...s.agent, items: [...s.agent.items, item] } }));
    return item.id;
  }
  private patchItem(id: string, fn: (it: AgentItem) => AgentItem) {
    this.set((s) => ({ agent: { ...s.agent, items: s.agent.items.map((it) => (it.id === id ? fn(it) : it)) } }));
  }
  private item(id: string) {
    return this.s.agent.items.find((i) => i.id === id);
  }
  private note(text: string, tone: AgentNoteTone = 'default') {
    this.push({ id: this.nid('note'), kind: 'note', text, tone });
  }
  private toast(text: string, tone: 'ok' | 'danger' = 'ok') {
    if (!text) return;
    const id = this.nid('toast');
    this.set((s) => ({ toasts: [...s.toasts, { id, text, tone }].slice(-4) }));
  }
  private label(run: Run) {
    const min = Math.floor(((this.vt - run.startVt) / 1000) * STORY_MIN_PER_VIRTUAL_SEC);
    return storyLabel(run.ch, min);
  }
  private apply(run: Run, effect: Effect) {
    const ctx = makeCtx(this.label(run), run.answers, run.approved);
    this.set((s) => ({ masjid: effect(s.masjid, ctx) }));
  }
  private activity(run: Run, text: string) {
    const at = this.label(run);
    this.set((s) => ({ activity: { ...s.activity, ...Object.fromEntries(run.ch.showcases.map((t) => [t, { text, at }])) } }));
  }
  private primary() {
    return this.runs.find((r) => r.ch.kind === 'story' && !r.done);
  }
  private setStatus() {
    const r = this.primary() ?? this.runs.find((x) => !x.done);
    const status = !r ? 'idle' : r.gate ? 'awaiting' : 'running';
    if (this.s.story.status !== status) this.set((s) => ({ story: { ...s.story, status } }));
  }
  private updateClock() {
    const r = this.primary() ?? this.runs.at(-1);
    if (!r || !r.ch.clockStart) return;
    const clock = this.label(r);
    if (clock !== this.s.story.clock) this.set((s) => ({ story: { ...s.story, clock } }));
  }

  // ------------------------------------------------------------ presenter API
  submit(text: string, via: 'typed' | 'voice' | 'chip' = 'typed') {
    const t = text.trim();
    if (!t) return;
    this.push({ id: this.nid('user'), kind: 'user', text: t, via });
    this.set((s) => ({ agent: { ...s.agent, composer: '' } }));

    // 1) a revision while a package is in review ("make it warmer")
    const reviewing = this.runs.find((r) => r.gate?.kind === 'package');
    if (reviewing && reviewing.gate?.kind === 'package') {
      const it = this.item(reviewing.gate.itemId);
      if (it?.kind === 'package') {
        const rev = it.spec.revisions?.find((r) => r.match.test(t));
        if (rev) {
          this.patchItem(it.id, (x) => (x.kind === 'package' ? { ...x, spec: mergePackage(x.spec, rev.patch), version: x.version + 1 } : x));
          this.after(500, () => this.note(rev.say, 'success'));
          return;
        }
      }
    }
    // 2) answering an open question by typing
    const asking = this.runs.find((r) => r.gate?.kind === 'ask');
    if (asking && asking.gate?.kind === 'ask') {
      const step = asking.ch.steps[asking.stepIx] as Extract<Step, { type: 'ask' }>;
      const lower = t.toLowerCase();
      const opt = step.options.find((o) => lower.includes(o.label.toLowerCase().split(/[\s,—-]+/)[0]));
      if (opt) return this.answer(asking.gate.itemId, opt.id, false);
    }
    // 3) route to a chapter
    const ch = matchChapter(t, this.s.story.chapterId);
    if (!ch) {
      this.after(600, () => this.note(FALLBACK));
      return;
    }
    this.start(ch.id, t);
  }

  start(id: ChapterId, input?: string) {
    const ch = chapterById(id);
    const story = this.s.story;
    if (ch.kind === 'story') {
      if (story.completed.includes(id)) {
        this.note(`That workflow (${ch.dayShort} · ${ch.title}) is already done. Pick it on the timeline to replay it.`);
        return;
      }
      if (this.runs.some((r) => r.ch.kind === 'story' && !r.done)) {
        this.note('Let’s finish the current workflow first — answer or approve the card above, or press Skip.', 'warning');
        return;
      }
    } else if (this.runs.some((r) => r.ch.id === id && !r.done)) return;

    const block = ch.guard?.(input ?? ch.prompt, this.s.masjid);
    if (block) {
      this.after(500, () => this.push({ id: this.nid('blocked'), kind: 'blocked', text: block }));
      return;
    }

    if (ch.kind === 'story') {
      // Starting out of order: silently fold earlier chapters so the world stays consistent.
      let masjid = this.s.masjid;
      const completed = [...story.completed];
      for (const c of STORY_CHAPTERS) {
        if (c.id === id) break;
        if (!completed.includes(c.id)) {
          masjid = foldChapter(c, masjid);
          completed.push(c.id);
        }
      }
      this.set((s) => ({ masjid, story: { ...s.story, completed, chapterId: id } }));
    }
    const run = new Run(ch, this.vt);
    this.runs.push(run);
    this.updateClock();
    this.nextStep(run);
    this.setStatus();
  }

  answer(itemId: string, optionId: string, echo = true) {
    const run = this.runs.find((r) => r.gate?.kind === 'ask' && r.gate.itemId === itemId);
    if (!run) return;
    const step = run.ch.steps[run.stepIx] as Extract<Step, { type: 'ask' }>;
    const opt = step.options.find((o) => o.id === optionId) ?? step.options[0];
    run.answers[step.id] = opt.id;
    run.pendingPatch = mergePatch(run.pendingPatch, opt.packagePatch);
    this.patchItem(itemId, (it) => (it.kind === 'ask' ? { ...it, answeredId: opt.id } : it));
    if (echo) this.push({ id: this.nid('user'), kind: 'user', text: opt.label, via: 'chip' });
    if (opt.effect) this.apply(run, opt.effect);
    run.gate = null;
    this.setStatus();
    this.after(350, () => {
      this.note(opt.reply);
      this.after(450, () => this.nextStep(run));
    });
  }

  approve(itemId: string) {
    const run = this.runs.find((r) => r.gate?.kind === 'package' && r.gate.itemId === itemId);
    const it = this.item(itemId);
    if (!run || it?.kind !== 'package') return;
    run.approved = it.spec;
    run.gate = null;
    this.patchItem(itemId, (x) => (x.kind === 'package' ? { ...x, status: 'approved' } : x));
    this.activity(run, `Approved: ${it.spec.title.replace(/^Ready to send:\s*/, '')}`);
    this.setStatus();
    this.after(300, () => this.nextStep(run));
  }

  decide(itemId: string, optionId: string) {
    const run = this.runs.find((r) => r.openEscalations.has(itemId));
    if (!run) return;
    const reply = run.openEscalations.get(itemId)!;
    run.openEscalations.delete(itemId);
    const opt = reply.escalate!.options.find((o) => o.id === optionId) ?? reply.escalate!.options[0];
    this.patchItem(itemId, (it) => (it.kind === 'escalation' ? { ...it, decidedId: opt.id } : it));
    this.apply(run, decisionEffect(reply, opt.id));
    if (run.streamItemId) {
      const entry: StreamEntry = { id: this.nid('entry'), at: this.label(run), from: reply.from, text: `You decided: ${opt.label}`, agent: opt.agentReply, flag: 'escalated' };
      this.patchItem(run.streamItemId, (it) => (it.kind === 'stream' ? { ...it, entries: [...it.entries, entry] } : it));
    }
    this.after(300, () => this.note(`Sent to ${reply.from}: “${opt.agentReply}”`, 'success'));
    if (run.streamFinished && run.openEscalations.size === 0 && run.gate?.kind === 'escalations') {
      run.gate = null;
      this.after(900, () => this.nextStep(run));
    }
    this.setStatus();
  }

  recapAction(itemId: string, actionId: string) {
    const it = this.item(itemId);
    if (it?.kind !== 'recap' || it.doneActions.includes(actionId)) return;
    const a = it.spec.actions.find((x) => x.id === actionId);
    if (!a) return;
    const nav: Record<string, () => void> = {
      households: () => this.set((s) => ({ ui: { ...s.ui, surface: 'admin', adminTab: 'households' } })),
      finances: () => this.set((s) => ({ ui: { ...s.ui, surface: 'admin', adminTab: 'finances' } })),
      website: () => this.set((s) => ({ ui: { ...s.ui, surface: 'web', webPage: 'home' } })),
      prayer: () => this.set((s) => ({ ui: { ...s.ui, surface: 'web', webPage: 'prayer' } })),
      tv: () => this.set((s) => ({ ui: { ...s.ui, surface: 'tv' } })),
    };
    if (nav[a.id]) return nav[a.id]();
    if (a.effect) {
      const effect = a.effect;
      this.set((s) => ({ masjid: effect(s.masjid, makeCtx(s.story.clock)) }));
    }
    this.patchItem(itemId, (x) => (x.kind === 'recap' ? { ...x, doneActions: [...x.doneActions, actionId] } : x));
    this.toast(a.toast);
  }

  /** Simulated mic: shows "Listening…", then types what the presenter would say next. */
  listen() {
    if (this.s.agent.listening) return;
    const target = this.nextUtterance();
    this.set((s) => ({ agent: { ...s.agent, listening: true, composer: '' } }));
    const typeOn = (i: number) => {
      const n = Math.min(target.length, i + 2);
      this.set((s) => ({ agent: { ...s.agent, composer: target.slice(0, n) } }));
      if (n < target.length) this.micTimers.push(setTimeout(() => typeOn(n), 18));
      else this.set((s) => ({ agent: { ...s.agent, listening: false } }));
    };
    this.micTimers.push(setTimeout(() => typeOn(0), 1400));
  }

  /** What the mic "hears": a revision while reviewing, the default answer while asking, else the next chapter's prompt. */
  nextUtterance(): string {
    const reviewing = this.runs.find((r) => r.gate?.kind === 'package');
    if (reviewing?.gate?.kind === 'package') {
      const it = this.item(reviewing.gate.itemId);
      const ex = it?.kind === 'package' ? it.spec.revisions?.find((r) => r.example)?.example : undefined;
      if (ex && it?.kind === 'package' && it.version === 1) return ex;
    }
    const asking = this.runs.find((r) => r.gate?.kind === 'ask');
    if (asking) {
      const step = asking.ch.steps[asking.stepIx] as Extract<Step, { type: 'ask' }>;
      return (step.options.find((o) => o.isDefault) ?? step.options[0]).label;
    }
    const next = STORY_CHAPTERS.find((c) => !this.s.story.completed.includes(c.id));
    return (next ?? chapterById(this.s.story.chapterId)).prompt;
  }

  pause() {
    this.set((s) => ({ story: { ...s.story, paused: true } }));
  }
  resume() {
    this.set((s) => ({ story: { ...s.story, paused: false } }));
  }
  togglePause() {
    if (this.s.story.paused) this.resume();
    else this.pause();
  }
  setSpeed(speed: 1 | 2 | 4) {
    this.set((s) => ({ story: { ...s.story, speed } }));
  }

  /** Timeline chip: rebuild the world as it was at the start of `id`. Proactive chapters start on their own. */
  jumpTo(id: ChapterId) {
    this.clearRuns();
    const ch = chapterById(id);
    const completed = STORY_CHAPTERS.filter((c) => c.order < ch.order).map((c) => c.id);
    this.set((s) => ({
      masjid: stateBefore(id),
      story: { ...s.story, chapterId: id, completed, status: 'idle', paused: false, clock: storyLabel(ch, 0) },
      agent: { items: [], composer: '', listening: false },
      activity: {},
    }));
    if (ch.proactive) this.after(700, () => this.start(id));
  }

  reset() {
    this.clearRuns();
    const fresh = initialDemoState();
    this.set((s) => ({ story: fresh.story, agent: fresh.agent, masjid: fresh.masjid, toasts: [], activity: {}, ui: { ...s.ui, tvFull: false } }));
    this.toast('Demo reset · back to Monday morning');
  }

  endJanazah() {
    this.set((s) => ({ masjid: { ...s.masjid, janazah: { ...s.masjid.janazah, active: false } } }));
    this.toast('Janazah override cleared · normal display restored');
  }

  private clearRuns() {
    this.q = [];
    this.runs = [];
    this.micTimers.forEach((t) => clearTimeout(t));
    this.micTimers = [];
  }

  // ------------------------------------------------------------ step player
  private nextStep(run: Run) {
    run.stepIx++;
    const step = run.ch.steps[run.stepIx];
    if (!step) return this.finish(run);
    this.play(run, step);
    this.setStatus();
  }

  private play(run: Run, step: Step) {
    switch (step.type) {
      case 'plan': {
        const id = this.nid('plan');
        this.push({ id, kind: 'plan', title: step.title, items: step.items.map((i) => ({ ...i, status: 'pending' as const })) });
        let t = 250;
        step.items.forEach((item, i) => {
          const setStatus = (status: 'running' | 'done') =>
            this.patchItem(id, (p) => (p.kind === 'plan' ? { ...p, items: p.items.map((x, j) => (j === i ? { ...x, status } : x)) } : p));
          this.after(t, () => setStatus('running'));
          t += item.ms;
          this.after(t, () => setStatus('done'));
        });
        this.after(t + 350, () => this.nextStep(run));
        return;
      }
      case 'ask': {
        const id = this.nid('ask');
        this.push({ id, kind: 'ask', stepId: step.id, question: step.question, options: step.options.map((o) => ({ id: o.id, label: o.label })) });
        run.gate = { kind: 'ask', itemId: id };
        return;
      }
      case 'say': {
        const text = typeof step.text === 'function' ? step.text(this.s.masjid) : step.text;
        this.note(text, step.tone);
        this.after(500, () => this.nextStep(run));
        return;
      }
      case 'package': {
        const spec = mergePackage(step.spec, run.pendingPatch);
        run.pendingPatch = undefined;
        const id = this.nid('pkg');
        this.push({ id, kind: 'package', spec, status: 'review', version: 1 });
        run.gate = { kind: 'package', itemId: id };
        return;
      }
      case 'execute': {
        const id = this.nid('exec');
        this.push({ id, kind: 'exec', title: step.title, tasks: step.tasks.map((t) => ({ label: t.label, status: 'pending' as const, progress: 0, total: t.count?.to, unit: t.count?.unit })) });
        const patchTask = (i: number, p: Partial<{ status: 'pending' | 'running' | 'done'; progress: number }>) =>
          this.patchItem(id, (x) => (x.kind === 'exec' ? { ...x, tasks: x.tasks.map((tk, j) => (j === i ? { ...tk, ...p } : tk)) } : x));
        let t = 200;
        step.tasks.forEach((task, i) => {
          this.after(t, () => patchTask(i, { status: 'running' }));
          if (task.count) {
            const frames = Math.max(1, Math.floor(task.ms / 100));
            for (let k = 1; k < frames; k++) this.after(t + (task.ms * k) / frames, () => patchTask(i, { progress: Math.round((task.count!.to * k) / frames) }));
          }
          t += task.ms;
          this.after(t, () => {
            if (task.effect) this.apply(run, task.effect);
            patchTask(i, { status: 'done', progress: task.count?.to ?? 0 });
            this.activity(run, task.label);
          });
        });
        this.after(t + 300, () => {
          if (step.doneSay) this.note(step.doneSay, 'success');
          this.after(400, () => this.nextStep(run));
        });
        return;
      }
      case 'stream': {
        const id = this.nid('stream');
        run.streamItemId = id;
        run.streamFinished = false;
        this.push({ id, kind: 'stream', title: step.title, entries: [], done: false });
        step.replies.forEach((r) =>
          this.after(r.at, () => {
            this.apply(run, replyEffect(r));
            const entry: StreamEntry = { id: this.nid('entry'), at: this.label(run), from: r.from, text: r.text, agent: r.agent, flag: r.flag, bulk: r.bulk };
            this.patchItem(id, (it) => (it.kind === 'stream' ? { ...it, entries: [...it.entries, entry] } : it));
            if (this.s.masjid.households.some((h) => h.id === r.householdId)) {
              this.set((s) => ({ ui: { ...s.ui, familyPhoneHousehold: r.householdId } }));
            }
            if (r.escalate) {
              const eid = this.nid('esc');
              this.push({ id: eid, kind: 'escalation', from: r.from, question: r.escalate.question, options: r.escalate.options.map((o) => ({ id: o.id, label: o.label })) });
              run.openEscalations.set(eid, r);
            }
            this.activity(run, r.bulk ? r.bulk.label : `Handled a reply from ${r.from}`);
          }),
        );
        const end = (step.replies.at(-1)?.at ?? 0) + 900;
        this.after(end, () => {
          this.patchItem(id, (it) => (it.kind === 'stream' ? { ...it, done: true } : it));
          run.streamFinished = true;
          if (run.openEscalations.size > 0) {
            run.gate = { kind: 'escalations' };
            this.note('Everything else is handled — I’m waiting on your decision above before I wrap up.', 'warning');
            this.setStatus();
          } else this.nextStep(run);
        });
        return;
      }
      case 'notify': {
        this.apply(run, notifyAdmin(step.body, step.kind));
        this.after(300, () => this.nextStep(run));
        return;
      }
      case 'recap': {
        const spec = step.recap(this.s.masjid);
        this.push({ id: this.nid('recap'), kind: 'recap', spec, doneActions: [] });
        if (spec.smsToAdmin) this.apply(run, notifyAdmin(spec.smsToAdmin, 'recap'));
        this.finish(run);
        return;
      }
    }
  }

  private finish(run: Run) {
    run.done = true;
    if (run.ch.kind === 'story') {
      const completed = this.s.story.completed.includes(run.ch.id) ? this.s.story.completed : [...this.s.story.completed, run.ch.id];
      const next = STORY_CHAPTERS.find((c) => !completed.includes(c.id));
      this.set((s) => ({ story: { ...s.story, completed, chapterId: next?.id ?? run.ch.id } }));
    }
    this.activity(run, `Finished: ${run.ch.title}`);
    this.setStatus();
  }
}

/** App-wide singleton. `main.tsx` calls `runner.attach()`. */
export const runner = new Runner();
