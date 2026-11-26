/**
 * CHAPTER 2 — Wednesday: winter prayer times change.
 * Shows the agent finding everything that depends on Maghrib/Isha and fixing it in one approval.
 * Talk track + UI notes: docs/workflows/02-wednesday-salah-change.md
 */
import type { Effect, MasjidState } from '../types';
import type { Chapter } from '../engine/types';
import { STORY } from '../data/seed';
import { toMin } from '../lib/time';
import { FAMILY_NIGHT, feed, learnFact, notifyAdmin, patchBanner, patchBooking, patchEvent, pipe, setPrayer, sms } from './fx';

const RSVP_UPDATE =
  'Quick update for Friday Family Night: with the new winter prayer times we’ll start at 5:55 PM, right after Maghrib. Isha together at 7:15. See you there! — Masjid Al-Noor';

/** Named households that RSVP'd on Monday get the update in their thread. */
const textRsvpFamilies: Effect = (s, ctx) =>
  ['siddiqui', 'khan', 'hassan', 'rahman', 'okafor'].reduce(
    (acc, id) => pipe(sms(id, 'masjid', RSVP_UPDATE), feed(id, 'sms', 'Family Night time update: now 5:55 PM'))(acc, ctx),
    s,
  );

/** Block an Iqamah that is not after its Adhan, using the times typed in the prompt. */
function guard(input: string, s: MasjidState): string | null {
  const re = /(maghrib|isha)\D{0,40}?(\d{1,2}:\d{2})\s*(am|pm)?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    const key = m[1].toLowerCase() as 'maghrib' | 'isha';
    const typed = `${m[2]} ${(m[3] ?? 'PM').toUpperCase()}`;
    const p = s.prayers.find((x) => x.key === key)!;
    const iq = toMin(typed);
    const ad = toMin(p.adhan);
    if (iq !== null && ad !== null && iq <= ad) {
      return `Blocked: ${p.name} Iqamah (${typed}) can’t be before or at Adhan (${p.adhan}). That would break the prayer boards — try a time after ${p.adhan}, like 5:40 PM.`;
    }
  }
  return null;
}

export const wedSalahChange: Chapter = {
  id: 'wed-salah-change',
  order: 2,
  kind: 'story',
  dayShort: 'Wed',
  dayLabel: STORY.wed,
  clockStart: '9:00 AM',
  title: 'Prayer times change',
  showcases: ['webtv', 'ops'],
  prompt: 'Starting this Friday, Maghrib Iqamah moves to 5:40 and Isha to 7:15.',
  match: [/\b(maghrib|isha|iqamah|salah|prayer times?|adhan)\b/i],
  guard,
  steps: [
    {
      type: 'plan',
      title: 'Checking the schedule change',
      items: [
        { label: 'Validating the new times', result: 'Maghrib: Adhan 5:28 → Iqamah 5:40 (12 min) ✓ · Isha: Adhan 7:00 → Iqamah 7:15 (15 min) ✓', source: 'Sanity check', ms: 800 },
        { label: 'Finding everything that depends on Maghrib & Isha', result: '5 things affected', source: 'Dependencies', ms: 900 },
        { label: 'Checking Friday Family Night', result: 'Starts “after Maghrib” → moves 5:45 → 5:55 PM · 63 RSVP’d families to tell', source: 'Events', ms: 700 },
        { label: 'Checking bookings', result: '1 conflict: Sat 6:45 PM private counseling now overlaps Isha (Imam Kareem leads)', source: 'Bookings', ms: 800 },
        { label: 'Drafting updates', result: '1 text to 63 families · 1 private text · banner + TV refresh', source: 'Content', ms: 600 },
      ],
    },
    {
      type: 'package',
      spec: {
        id: 'pkg-salah-change',
        title: 'Review the schedule change',
        summary: 'Effective Fri, Dec 4 · 6 surfaces · 63 families · 1 private rebooking',
        diff: [
          { label: 'Maghrib Iqamah', before: '5:33 PM', after: '5:40 PM' },
          { label: 'Isha Iqamah', before: '7:30 PM', after: '7:15 PM' },
          { label: 'Family Night start', before: '5:45 PM', after: '5:55 PM' },
          { label: 'Isha at Family Night', before: '—', after: '7:15 PM, together in the hall' },
          { label: 'Sat counseling (confidential)', before: '6:45 PM', after: 'Offer Sat 7:45 PM or Sun 6:45 PM' },
        ],
        sms: { label: 'Text to RSVP’d families', audience: '63 families who RSVP’d', text: RSVP_UPDATE },
        extraSms: {
          label: 'Private text',
          audience: '1 confidential recipient',
          text: 'As-Salaamu Alaikum. Our prayer schedule changed, so your Saturday 6:45 PM appointment with Imam Kareem overlaps Isha. Reply 1 for Sat 7:45 PM or 2 for Sun 6:45 PM. — Masjid Al-Noor office',
        },
        destinations: ['Salah schedule (single source of truth)', 'Website prayer times + 7-day table', 'Lobby TV countdown & strip', '24/7 Concierge answers', 'Family Night banner'],
        guardrails: ['Every Iqamah validated after its Adhan', 'Only the 63 RSVP’d families are texted, not all 342', 'Counseling stays confidential — no names in admin views'],
        approveLabel: 'Approve & Update Everything',
      },
    },
    {
      type: 'execute',
      title: 'Applying the new schedule',
      tasks: [
        { label: 'Updating the salah schedule', ms: 600, effect: pipe(setPrayer('maghrib', 'iqamah', '5:40 PM'), setPrayer('isha', 'iqamah', '7:15 PM')) },
        { label: 'Refreshing website prayer times & 7-day table', ms: 500 },
        { label: 'Retargeting the Lobby TV countdown', ms: 500 },
        {
          label: 'Moving Family Night to 5:55 PM',
          ms: 600,
          effect: pipe(
            patchEvent(FAMILY_NIGHT, { startLabel: '5:55 PM', anchor: { prayer: 'maghrib', offsetMin: 15 } }),
            patchBanner(FAMILY_NIGHT, { details: `${STORY.fri} · 5:55 PM, right after Maghrib · Main Community Hall` }),
          ),
        },
        { label: 'Updating Concierge answers', ms: 400, effect: learnFact('From Fri, Dec 4: Maghrib Iqamah 5:40 PM, Isha Iqamah 7:15 PM. Family Night starts 5:55 PM.') },
        { label: 'Texting 63 RSVP’d families', ms: 1600, count: { to: 63, unit: 'texts' }, effect: textRsvpFamilies },
        { label: 'Sending 1 private text', ms: 400 },
      ],
      doneSay: 'Everything is on the new times. I’ll watch for replies and the counseling rebooking.',
    },
    {
      type: 'stream',
      title: 'Live replies · schedule change',
      replies: [
        { at: 1200, householdId: 'siddiqui', from: 'Tariq Siddiqui', text: 'Thanks for the heads up!', flag: 'ack' },
        {
          at: 3000, householdId: 'confidential', from: 'Counseling client (confidential)', text: '2', flag: 'rsvp',
          agent: 'Confirmed: Sunday 6:45 PM with Imam Kareem. See you then.',
          effect: patchBooking('b4', { detail: 'Sun Dec 6 · 6:45 PM · Confidential Slot', status: 'moved', day: 'Sun Dec 6' }),
          notify: { body: 'Counseling moved to Sun 6:45 PM (confidential)', kind: 'info' },
        },
        {
          at: 5000, householdId: 'khan', from: 'Imran Khan', text: 'Can we still come at 6:30? Kids have practice.', flag: 'question',
          agent: 'Of course — dinner is served until 7:00 PM. See you then!',
        },
        {
          at: 7000, householdId: 'bulk', from: 'Operations AI', text: '', flag: 'ack',
          bulk: { count: 21, label: '21 more families acknowledged · 0 texts bounced' },
          effect: notifyAdmin('Schedule change delivered to all 63 RSVP’d families', 'info'),
        },
      ],
    },
    {
      type: 'recap',
      recap: () => ({
        title: 'Schedule change · done in under 2 minutes',
        stats: [
          { label: 'Surfaces updated', value: '6' },
          { label: 'Families notified', value: '63' },
          { label: 'Appointments rebooked', value: '1' },
          { label: 'Conflicts left', value: '0' },
        ],
        bullets: [
          'Lobby TV countdown now targets Maghrib at 5:40 PM.',
          'Website 7-day table and Concierge answers use the new times.',
          'Family Night banner shows 5:55 PM everywhere.',
        ],
        actions: [
          { id: 'tv', label: 'Open Lobby TV', primary: true, toast: '' },
          { id: 'prayer', label: 'View prayer times', toast: '' },
        ],
        smsToAdmin: 'Schedule updated: Maghrib 5:40, Isha 7:15 from Friday. Family Night moved to 5:55 PM, 63 families told, 1 counseling slot rebooked. — Operations AI',
      }),
    },
  ],
};
