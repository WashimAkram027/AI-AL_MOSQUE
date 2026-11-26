/**
 * CHAPTER 4 — Saturday: the agent reports back on its own.
 * No prompt needed: selecting Saturday on the timeline (or typing "how did Family Night go?") starts it.
 * Talk track + UI notes: docs/workflows/04-saturday-recap.md
 */
import type { Effect, Household } from '../types';
import type { Chapter } from '../engine/types';
import { STORY } from '../data/seed';
import { usd0 } from '../lib/money';
import { DINNER_CAMPAIGN, FAMILY_NIGHT, addHousehold, familyNight, feed, foodEstimate, notifyAdmin, patchDrift, patchEvent, people, pipe } from './fx';

const NO_SHOWS = 7; // people from the 2 RSVP'd families who didn't come
const WALK_INS = 9;
const COST = { catering: 1190, supplies: 60 };

const newcomer = (id: string, name: string, first: string, full: string, members: number): Household => ({
  id, name, initials: name.split(' ').map((w) => w[0]).join('').slice(0, 2), contactFirstName: first, contactFullName: full,
  phoneLast4: '0000', members, parents: full, kids: 'Not recorded yet', tags: ['Newcomer', 'First visit: Family Night'], segments: ['newcomer'],
  prefs: { events: true, janazah: true, digest: false, volunteering: false }, textsThisWeek: 0, lifetimeGiving: 0, zakat2026: 0,
  feed: [{ id: `${id}-1`, kind: 'checkin', text: 'First visit: checked in at Friday Family Night', at: 'Fri 5:58 PM' }],
});

const recordAttendance: Effect = (s, ctx) =>
  ['siddiqui', 'khan', 'hassan', 'rahman', 'okafor'].reduce(
    (acc, id) => feed(id, 'checkin', 'Attended Friday Family Night · checked in at the door')(acc, ctx),
    patchEvent(FAMILY_NIGHT, { status: 'done', attendedFamilies: 61, walkIns: WALK_INS, onWebsite: false, onLobbyTv: false })(s, ctx),
  );

const createNewcomers: Effect = pipe(
  addHousehold(newcomer('diallo', 'Diallo Family', 'Mariama', 'Mariama Diallo', 4)),
  addHousehold(newcomer('hussein', 'Hussein Family', 'Kareem', 'Kareem Hussein', 3)),
  addHousehold(newcomer('yilmaz', 'Yilmaz Family', 'Elif', 'Elif Yilmaz', 5)),
  addHousehold(newcomer('rahimi', 'Rahimi Family', 'Farid', 'Farid Rahimi', 2)),
);

const clearDrift: Effect = (s, ctx) =>
  pipe(
    patchDrift('donors', { count: 15, resolvedNote: '3 drifting families came back at Family Night' }),
    feed('rahman', 'note', 'Quiet Drift flag cleared · attended Family Night'),
  )(
    {
      ...s,
      households: s.households.map((h) =>
        h.id === 'rahman' ? { ...h, tags: h.tags.filter((t) => t !== 'Quiet Drift'), segments: h.segments.filter((g) => g !== 'drift') } : h,
      ),
    },
    ctx,
  );

const closeCampaign: Effect = (s) => ({ ...s, campaigns: s.campaigns.map((c) => (c.id === DINNER_CAMPAIGN ? { ...c, status: 'closed', onWebsite: false, onLobbyTv: false } : c)) });

export const satRecap: Chapter = {
  id: 'sat-recap',
  order: 4,
  kind: 'story',
  dayShort: 'Sat',
  dayLabel: STORY.sat,
  clockStart: '9:00 AM',
  title: 'Morning-after recap',
  showcases: ['pulse', 'households', 'finances'],
  proactive: true,
  prompt: 'How did Family Night go?',
  match: [/how did|how was|recap|went\b|report/i],
  steps: [
    { type: 'notify', body: 'Good morning, Imam Kareem. Your Family Night recap is ready.', kind: 'recap' },
    { type: 'say', text: 'As-Salaamu Alaikum, Imam Kareem. Here’s how last night went — pulled from door check-ins, RSVPs and the giving ledger.' },
    {
      type: 'plan',
      title: 'Putting the recap together',
      items: [
        { label: 'Matching door check-ins to RSVPs', result: '61 of 63 RSVP’d families checked in · 9 walk-ins', source: 'Check-ins', ms: 800 },
        { label: 'Finding new faces', result: '4 first-time families (no profile before last night)', source: 'Households', ms: 700 },
        { label: 'Checking Quiet Drift', result: '3 drifting families attended — flags can be cleared', source: 'Board Pulse', ms: 700 },
        { label: 'Closing the books', result: `Dinner ${usd0(COST.catering)} + supplies ${usd0(COST.supplies)} = ${usd0(COST.catering + COST.supplies)} · fully covered`, source: 'Ledger', ms: 700 },
      ],
    },
    {
      type: 'execute',
      title: 'Updating records (internal — no texts sent)',
      tasks: [
        { label: 'Logging attendance to 61 household profiles', ms: 900, count: { to: 61, unit: 'profiles' }, effect: recordAttendance },
        { label: 'Creating 4 newcomer profiles', ms: 600, effect: createNewcomers },
        { label: 'Clearing 3 Quiet Drift flags', ms: 500, effect: clearDrift },
        { label: 'Archiving the event from the website & Lobby TV', ms: 400, effect: closeCampaign },
        { label: 'Adding Family Night to the Board Pulse report', ms: 400, effect: notifyAdmin('Board Pulse updated with Family Night results', 'info') },
      ],
    },
    {
      type: 'recap',
      recap: (s) => {
        const e = familyNight(s);
        const rsvpPeople = people(e);
        const attended = rsvpPeople - NO_SHOWS + WALK_INS;
        const ordered = foodEstimate(rsvpPeople);
        const c = s.campaigns.find((x) => x.id === DINNER_CAMPAIGN);
        const surplus = (c?.raised ?? 0) - (COST.catering + COST.supplies);
        return {
          title: 'Friday Family Night · final recap',
          stats: [
            { label: 'Attended', value: `${attended} people` },
            { label: 'RSVP accuracy', value: `${Math.round(((e?.attendedFamilies ?? 61) / Math.max(1, e?.rsvpFamilies ?? 63)) * 100)}% (${e?.attendedFamilies ?? 61} of ${e?.rsvpFamilies ?? 63})` },
            { label: 'New families', value: '4' },
            { label: 'Drift families back', value: '3' },
            { label: 'Food', value: `${ordered} ordered · ${Math.max(0, ordered - attended)} left` },
            { label: 'Sponsorship surplus', value: usd0(Math.max(0, surplus)), financial: true },
          ],
          bullets: [
            'Welcome texts for the 4 new families are drafted and waiting for you.',
            'Thank-you texts to all sponsors go out at 10:00 AM.',
            'Families asked for this monthly — I can set up a recurring First-Friday Family Night.',
          ],
          actions: [
            { id: 'welcome', label: 'Approve 4 welcome texts', primary: true, toast: '4 welcome texts sent · newcomer sequence started' },
            { id: 'briefing', label: 'Email board briefing', toast: '1-page board briefing emailed to 7 board members' },
            { id: 'monthly', label: 'Make it monthly', toast: 'First-Friday Family Night drafted for Jan 1 — waiting for your OK' },
          ],
          smsToAdmin: `Family Night recap: ${attended} attended (61 of 63 RSVP’d families + ${WALK_INS} walk-ins), 4 new families, 3 drift families back, dinner fully covered with ${usd0(Math.max(0, surplus))} left over. Full report in Board Pulse. — Operations AI`,
        };
      },
    },
  ],
};

export const SAT_DAY = STORY.sat;
