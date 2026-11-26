/**
 * Headless replay of chapters. Used to:
 *  - jump to any chapter on the timeline (fold every earlier story chapter with default answers),
 *  - finish a chapter instantly,
 *  - test that every script runs without throwing.
 * The runner uses the SAME helpers (`replyEffect`, `mergePackage`) so playing and folding always agree.
 */
import type { Effect, EffectCtx, MasjidState } from '../types';
import type { Chapter, ChapterId, PackagePatch, PackageSpec, Reply } from './types';
import { notifyAdmin, pipe, sms } from '../workflows/fx';
import { STORY_CHAPTERS } from '../workflows';
import { fmtMin, toMin } from '../lib/time';
import { initialState } from '../data/seed';

/** Households that exist on the family phone (pseudo ids like 'bulk' never get SMS threads). */
const isRealHousehold = (s: MasjidState, id: string) => s.households.some((h) => h.id === id);

/** Story-time label: chapter day + clockStart + elapsed story minutes. */
export function storyLabel(ch: Chapter, elapsedStoryMin: number): string {
  if (!ch.clockStart) return 'Just now';
  return `${ch.dayShort} ${fmtMin((toMin(ch.clockStart) ?? 0) + elapsedStoryMin)}`;
}

/** 1 virtual second = 1 story minute (so a 25-second reply stream spans ~25 story minutes). */
export const STORY_MIN_PER_VIRTUAL_SEC = 1;

export function makeCtx(at: string, answers: Record<string, string> = {}, approved?: PackageSpec): EffectCtx {
  let n = 0;
  const stamp = Math.random().toString(36).slice(2, 7);
  return { at, answers, approved, id: (p = 'id') => `${p}-${stamp}-${++n}` };
}

export function mergePackage(spec: PackageSpec, patch?: PackagePatch): PackageSpec {
  if (!patch) return spec;
  return { ...spec, ...patch, banner: spec.banner || patch.banner ? { ...spec.banner!, ...patch.banner } : undefined } as PackageSpec;
}

/** Everything one reply does to the world: family text → agent text → script effect → admin push. */
export function replyEffect(reply: Reply): Effect {
  return (s, ctx) => {
    const real = isRealHousehold(s, reply.householdId);
    return pipe(
      real && reply.text ? sms(reply.householdId, 'family', reply.text) : undefined,
      real && reply.agent ? sms(reply.householdId, 'masjid', reply.agent) : undefined,
      reply.effect,
      reply.notify ? notifyAdmin(reply.notify.body, reply.notify.kind) : undefined,
    )(s, ctx);
  };
}

/** What happens after the admin decides an escalation (optionId omitted → default option). */
export function decisionEffect(reply: Reply, optionId?: string): Effect {
  return (s, ctx) => {
    if (!reply.escalate) return s;
    const opts = reply.escalate.options;
    const opt = opts.find((o) => o.id === optionId) ?? opts.find((o) => o.isDefault) ?? opts[0];
    return pipe(isRealHousehold(s, reply.householdId) ? sms(reply.householdId, 'masjid', opt.agentReply) : undefined, opt.effect)(s, ctx);
  };
}

/** Apply a whole chapter with default answers and no revisions. */
export function foldChapter(ch: Chapter, start: MasjidState): MasjidState {
  let s = start;
  const answers: Record<string, string> = {};
  let pending: PackagePatch | undefined;
  let approved: PackageSpec | undefined;
  let minute = 0;
  const ctx = () => makeCtx(storyLabel(ch, minute), answers, approved);
  for (const step of ch.steps) {
    switch (step.type) {
      case 'plan':
        minute += 1;
        break;
      case 'ask': {
        const opt = step.options.find((o) => o.isDefault) ?? step.options[0];
        answers[step.id] = opt.id;
        pending = opt.packagePatch ? { ...pending, ...opt.packagePatch } : pending;
        if (opt.effect) s = opt.effect(s, ctx());
        break;
      }
      case 'package':
        approved = mergePackage(step.spec, pending);
        pending = undefined;
        break;
      case 'execute':
        for (const t of step.tasks) if (t.effect) s = t.effect(s, ctx());
        minute += 2;
        break;
      case 'stream':
        for (const r of step.replies) {
          const at = minute + Math.round((r.at / 1000) * STORY_MIN_PER_VIRTUAL_SEC);
          const c = makeCtx(storyLabel(ch, at), answers, approved);
          s = replyEffect(r)(s, c);
          if (r.escalate) s = decisionEffect(r)(s, c);
        }
        minute += Math.round(((step.replies.at(-1)?.at ?? 0) / 1000) * STORY_MIN_PER_VIRTUAL_SEC);
        break;
      case 'notify':
        s = notifyAdmin(step.body, step.kind)(s, ctx());
        break;
      case 'recap': {
        const spec = step.recap(s);
        if (spec.smsToAdmin) s = notifyAdmin(spec.smsToAdmin, 'recap')(s, ctx());
        break;
      }
      case 'say':
        break;
    }
  }
  return s;
}

/** State at the START of `id`: every earlier story chapter folded in order. */
export function stateBefore(id: ChapterId): MasjidState {
  let s = initialState();
  for (const ch of STORY_CHAPTERS) {
    if (ch.id === id) break;
    s = foldChapter(ch, s);
  }
  return s;
}
