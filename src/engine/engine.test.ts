import { describe, expect, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { Runner } from './runner';
import { foldChapter, stateBefore } from './fold';
import { initialDemoState, type DemoState } from '../store/store';
import { matchChapter, satRecap } from '../workflows';
import { DINNER_CAMPAIGN, FAMILY_NIGHT, familyNight, people } from '../workflows/fx';
import type { AgentItem } from './types';

const fresh = () => {
  const store = createStore<DemoState>()(() => initialDemoState());
  return { store, runner: new Runner(store) };
};
/** Advance virtual time in 100 ms steps until `pred` holds (or fail). */
function until(runner: Runner, store: ReturnType<typeof fresh>['store'], pred: (s: DemoState) => boolean, maxMs = 120_000) {
  for (let t = 0; t < maxMs; t += 100) {
    if (pred(store.getState())) return;
    runner.tick(100);
  }
  throw new Error('condition never met');
}
const last = (s: DemoState, kind: AgentItem['kind']) => [...s.agent.items].reverse().find((i) => i.kind === kind);

describe('routing', () => {
  it('maps prompts to chapters', () => {
    expect(matchChapter('Friday family night is confirmed, make a banner')?.id).toBe('mon-family-night');
    expect(matchChapter('Maghrib iqamah moves to 5:40')?.id).toBe('wed-salah-change');
    expect(matchChapter('ask donors to sponsor the dinner')?.id).toBe('thu-sponsor-dinner');
    expect(matchChapter('how did it go?')?.id).toBe('sat-recap');
    expect(matchChapter('send a janazah alert')?.id).toBe('janazah');
    expect(matchChapter('what is the weather')).toBeNull();
  });
});

describe('fold (timeline jumps)', () => {
  it('produces consistent end-of-week numbers', () => {
    const s = foldChapter(satRecap, stateBefore('sat-recap'));
    const e = familyNight(s)!;
    expect(e.rsvpFamilies).toBe(63);
    expect(people(e)).toBe(238);
    expect(e.status).toBe('done');
    expect(s.prayers.find((p) => p.key === 'maghrib')!.iqamah).toBe('5:40 PM');
    expect(s.campaigns.find((c) => c.id === DINNER_CAMPAIGN)!.raised).toBe(1340);
    expect(s.households.filter((h) => h.segments.includes('newcomer')).length).toBeGreaterThanOrEqual(6);
    expect(s.bookings.find((b) => b.id === 'b4')!.status).toBe('moved');
  });
});

describe('runner · Monday end to end', () => {
  it('plans, asks, revises, approves, streams, escalates and recaps', () => {
    const { store, runner } = fresh();
    runner.submit('Friday Family Night is confirmed. Create a banner and send the invitation.');

    until(runner, store, (s) => s.story.status === 'awaiting' && !!last(s, 'ask'));
    const ask = last(store.getState(), 'ask')!;
    runner.answer(ask.id, 'dinner');

    until(runner, store, (s) => s.story.status === 'awaiting' && !!last(s, 'package'));
    runner.submit('make it a bit warmer please');
    runner.tick(1000);
    const pkg = last(store.getState(), 'package');
    expect(pkg?.kind === 'package' && pkg.version).toBe(2);
    runner.approve(pkg!.id);

    until(runner, store, (s) => !!last(s, 'escalation'));
    const esc = last(store.getState(), 'escalation')!;
    until(runner, store, (s) => s.story.status === 'awaiting');
    runner.decide(esc.id, 'yes');

    until(runner, store, (s) => s.story.completed.includes('mon-family-night'));
    const s = store.getState();
    const e = s.masjid.events.find((x) => x.id === FAMILY_NIGHT)!;
    expect(e.rsvpFamilies).toBe(63);
    expect(e.banner?.subtitle).toContain('good company'); // the revision was approved
    expect(s.masjid.threads.siddiqui.messages.length).toBeGreaterThan(2);
    expect(s.masjid.adminInbox.some((n) => n.kind === 'recap')).toBe(true);
    expect(last(s, 'recap')).toBeTruthy();
    expect(s.story.chapterId).toBe('wed-salah-change');
  });

  it('pauses the clock', () => {
    const { store, runner } = fresh();
    runner.submit('Friday Family Night is confirmed, create a banner');
    runner.pause();
    const before = JSON.stringify(store.getState().agent.items);
    runner.tick(5000);
    expect(JSON.stringify(store.getState().agent.items)).toBe(before);
  });
});

describe('runner · other chapters', () => {
  it('blocks an Iqamah before Adhan on Wednesday', () => {
    const { store, runner } = fresh();
    runner.jumpTo('wed-salah-change');
    runner.submit('Maghrib iqamah moves to 5:20 this Friday');
    runner.tick(1000);
    expect(last(store.getState(), 'blocked')).toBeTruthy();
  });

  it('plays Wed, Thu (with skip) and the proactive Saturday recap', () => {
    const { store, runner } = fresh();
    runner.jumpTo('wed-salah-change');
    runner.submit('Starting this Friday, Maghrib Iqamah moves to 5:40 and Isha to 7:15.');
    until(runner, store, (s) => !!last(s, 'package') && s.story.status === 'awaiting');
    runner.approve(last(store.getState(), 'package')!.id);
    until(runner, store, (s) => s.story.completed.includes('wed-salah-change'));
    expect(store.getState().masjid.prayers.find((p) => p.key === 'isha')!.iqamah).toBe('7:15 PM');

    runner.submit('Ask our regular donors to sponsor Friday’s dinner');
    until(runner, store, (s) => !!last(s, 'package') && s.story.status === 'awaiting');
    runner.approve(last(store.getState(), 'package')!.id);
    runner.skip();
    until(runner, store, (s) => s.story.completed.includes('thu-sponsor-dinner'));
    expect(store.getState().masjid.campaigns.find((c) => c.id === DINNER_CAMPAIGN)!.raised).toBe(1340);

    runner.jumpTo('sat-recap');
    until(runner, store, (s) => s.story.completed.includes('sat-recap'));
    const recap = last(store.getState(), 'recap');
    expect(recap?.kind === 'recap' && recap.spec.title).toContain('final recap');
  });

  it('runs the Janazah interrupt alongside the story', () => {
    const { store, runner } = fresh();
    runner.submit('Send an emergency Janazah alert');
    until(runner, store, (s) => !!last(s, 'package') && s.story.status === 'awaiting');
    runner.approve(last(store.getState(), 'package')!.id);
    until(runner, store, (s) => s.masjid.janazah.active);
    expect(store.getState().masjid.janazah.active).toBe(true);
  });
});
