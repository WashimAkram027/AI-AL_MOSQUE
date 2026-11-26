/**
 * CHAPTER 1 — Monday: launch Friday Family Night.
 * Talk track + UI notes: docs/workflows/01-monday-family-night.md
 */
import type { BannerSpec, Effect } from '../types';
import type { Chapter, PackageSpec } from '../engine/types';
import { STORY } from '../data/seed';
import {
  FAMILY_NIGHT, bulkRsvp, countTexts, createEvent, dietary, familyNight, feed, foodEstimate, give, learnFact,
  patchEvent, people, pipe, rsvp, setPref, sms,
} from './fx';

const BANNER: BannerSpec = {
  variant: 'emerald',
  eyebrow: 'Masjid Al-Noor · This Friday',
  title: 'Friday Family Night',
  subtitle: 'Dinner, games & a short talk for the whole family',
  details: `${STORY.fri} · 5:45 PM, right after Maghrib · Main Community Hall`,
  footer: 'Free · Kids’ corner · RSVP by text',
};

const INVITE =
  'As-Salaamu Alaikum [First Name]! You’re invited to Friday Family Night at Masjid Al-Noor — Fri, Dec 4, right after Maghrib (5:45 PM). Dinner is on us, plus games and a kids’ corner. Reply with how many are coming, like “5, 2 kids”. — Masjid Al-Noor';

const PACKAGE: PackageSpec = {
  id: 'pkg-family-night',
  title: 'Ready to send: Friday Family Night',
  summary: '214 households · website banner · Lobby TV slide · reminder Fri 2:00 PM',
  banner: BANNER,
  sms: { label: 'Invitation text', audience: '214 households · first names personalized', text: INVITE },
  destinations: ['Website homepage banner', 'Lobby TV #01 slide', '214 personal texts', '24/7 Concierge answers', 'Reminder · Fri 2:00 PM'],
  guardrails: [
    'Uses 1 of 2 weekly texts per household',
    '12 households at their weekly cap are skipped, 3 opted out',
    'Sends now (10:05 AM) — outside quiet hours',
    'STOP is honored instantly',
  ],
  approveLabel: 'Approve & Send',
  revisions: [
    {
      match: /warm|dish|potluck|dessert|friendl|nicer|personal/i,
      example: 'Make it a bit warmer, and invite families to bring a dessert.',
      say: 'Updated — warmer wording, and a line inviting families to bring a dessert to share.',
      patch: {
        banner: { subtitle: 'An evening of dinner, games & good company for the whole family', footer: 'Free · Kids’ corner · Desserts welcome · RSVP by text' },
        sms: {
          label: 'Invitation text',
          audience: '214 households · first names personalized',
          text: 'As-Salaamu Alaikum [First Name]! We’d love to have your family at Friday Family Night — Fri, Dec 4, right after Maghrib (5:45 PM). Dinner is on us; bring a dessert to share if you like. Games and a kids’ corner too. Just reply with how many are coming, like “5, 2 kids”. — Masjid Al-Noor',
        },
      },
    },
    {
      match: /style|design|color|colour|another|dark|cream|look/i,
      say: 'Here’s the night-sky version of the banner. Say “another style” again to switch back.',
      patch: { banner: { variant: 'night' } },
    },
  ],
};

/** Personalized invite into each household's thread + weekly cap counting. */
const sendInvites: Effect = (s, ctx) => {
  const text = ctx.approved?.sms?.text ?? INVITE;
  const eligible = s.households.filter((h) => h.prefs.events && h.textsThisWeek < 2);
  let next = countTexts(eligible.map((h) => h.id))(s, ctx);
  for (const h of eligible) {
    next = sms(h.id, 'masjid', text.replace('[First Name]', h.contactFirstName))(next, ctx);
    next = feed(h.id, 'sms', 'Invited to Friday Family Night (text)')(next, ctx);
  }
  return patchEvent(FAMILY_NIGHT, { invitedHouseholds: 214 })(next, ctx);
};

const publishEvent: Effect = (s, ctx) =>
  createEvent({
    id: FAMILY_NIGHT,
    title: 'Friday Family Night',
    dateLabel: STORY.fri,
    startLabel: '5:45 PM',
    anchor: { prayer: 'maghrib', offsetMin: 12 },
    place: 'Main Community Hall',
    status: 'live',
    invitedHouseholds: 0,
    rsvpFamilies: 0,
    adults: 0,
    kids: 0,
    dietaryNotes: [],
    banner: ctx.approved?.banner ?? BANNER,
    onWebsite: true,
    onLobbyTv: false,
  })(s, ctx);

export const monFamilyNight: Chapter = {
  id: 'mon-family-night',
  order: 1,
  kind: 'story',
  dayShort: 'Mon',
  dayLabel: STORY.mon,
  clockStart: '10:00 AM',
  title: 'Launch Family Night',
  showcases: ['ops', 'webtv', 'households'],
  prompt: 'Friday Family Night is confirmed. Create a banner and send the invitation.',
  match: [/family\s*night/i, /\b(banner|invit\w*)\b/i],
  steps: [
    {
      type: 'plan',
      title: 'Planning Friday Family Night',
      items: [
        { label: 'Reading your request', result: `Friday Family Night · ${STORY.fri} · after Maghrib`, source: 'Request', ms: 600 },
        { label: 'Checking the salah schedule', result: 'Maghrib Iqamah 5:33 PM → doors open 5:45 PM', source: 'Prayer times', ms: 700 },
        { label: 'Checking the hall calendar', result: 'Main Community Hall free 5:30–9:00 PM · no conflicts', source: 'Bookings', ms: 700 },
        { label: 'Building the audience', result: '229 households with event texts ON → 214 eligible (12 at weekly cap · 3 opted out)', source: 'Households', ms: 900 },
        { label: 'Drafting banner & invitation', result: 'Banner for website + Lobby TV · personalized text', source: 'Content', ms: 700 },
      ],
    },
    {
      type: 'ask',
      id: 'food',
      question: 'Quick check before I finish the draft: is dinner provided, or is it a potluck?',
      options: [
        { id: 'dinner', label: 'Dinner provided', isDefault: true, reply: 'Got it — dinner is on the masjid.' },
        {
          id: 'potluck',
          label: 'Potluck — families bring a dish',
          reply: 'Got it — potluck. I’ll ask families to bring a dish.',
          packagePatch: {
            banner: { subtitle: 'A potluck evening of food, games & a short talk', footer: 'Free · Bring a dish · RSVP by text' },
            sms: {
              label: 'Invitation text',
              audience: '214 households · first names personalized',
              text: 'As-Salaamu Alaikum [First Name]! You’re invited to Friday Family Night at Masjid Al-Noor — Fri, Dec 4, right after Maghrib (5:45 PM). It’s a potluck, so bring a dish to share. Games and a kids’ corner too. Reply with how many are coming, like “5, 2 kids”. — Masjid Al-Noor',
            },
          },
        },
        {
          id: 'desserts',
          label: 'Dinner provided, desserts welcome',
          reply: 'Got it — dinner is provided and desserts are welcome.',
          packagePatch: { banner: { footer: 'Free · Kids’ corner · Desserts welcome · RSVP by text' } },
        },
      ],
    },
    { type: 'package', spec: PACKAGE },
    {
      type: 'execute',
      title: 'Sending Friday Family Night',
      tasks: [
        { label: 'Publishing banner to masjidalnoor.org', ms: 700, effect: publishEvent },
        { label: 'Adding slide to Lobby TV #01 rotation', ms: 600, effect: patchEvent(FAMILY_NIGHT, { onLobbyTv: true }) },
        {
          label: 'Teaching the 24/7 Concierge about Family Night',
          ms: 500,
          effect: learnFact('Friday Family Night: Fri, Dec 4, 5:45 PM (after Maghrib), Main Community Hall. Free, dinner provided, kids’ corner. RSVP by text.'),
        },
        { label: 'Sending 214 personal texts', ms: 2600, count: { to: 214, unit: 'texts' }, effect: sendInvites },
        { label: 'Scheduling Friday 2:00 PM reminder', ms: 400 },
      ],
      doneSay: 'Sent. I’m handling replies as they come in and will flag anything that needs you.',
    },
    {
      type: 'stream',
      title: 'Live replies · Friday Family Night',
      replies: [
        {
          at: 1500, householdId: 'siddiqui', from: 'Tariq Siddiqui', text: '5 of us in sha Allah, 2 kids', flag: 'rsvp',
          agent: 'JazakAllahu khayran, Tariq! 5 seats saved (3 adults, 2 kids). Any dietary needs we should know about?',
          effect: rsvp('siddiqui', 3, 2), notify: { body: 'Siddiqui family RSVP’d · 5 people', kind: 'rsvp' },
        },
        {
          at: 4000, householdId: 'siddiqui', from: 'Tariq Siddiqui', text: 'Two of us are vegetarian', flag: 'rsvp',
          agent: 'Noted — 2 vegetarian plates for the Siddiqui family. See you Friday!', effect: dietary('Siddiqui · 2 vegetarian', 'siddiqui'),
        },
        {
          at: 6000, householdId: 'khan', from: 'Imran Khan', text: 'Yes! 7 of us, 4 kids', flag: 'rsvp',
          agent: 'Wonderful, Imran — 7 seats saved (3 adults, 4 kids).', effect: rsvp('khan', 3, 4), notify: { body: 'Khan family RSVP’d · 7 people', kind: 'rsvp' },
        },
        {
          at: 8500, householdId: 'hassan', from: 'Nadia Hassan', text: 'What time again?', flag: 'question',
          agent: '5:45 PM, right after Maghrib, in the Main Community Hall. Shall I save seats for you?',
        },
        { at: 10500, householdId: 'hassan', from: 'Nadia Hassan', text: 'Yes please, 2', flag: 'rsvp', agent: 'Done — 2 seats saved, Nadia.', effect: rsvp('hassan', 2, 0) },
        {
          at: 12500, householdId: 'rahman', from: 'Omar Rahman', text: 'We’ll be there, 3 of us', flag: 'rsvp',
          agent: 'That’s great to hear, Omar — 3 seats saved. We’ve missed you!',
          effect: pipe(rsvp('rahman', 2, 1), feed('rahman', 'note', 'Re-engaged: RSVP’d to Family Night after 8 quiet months')),
          notify: { body: 'Rahman family (Quiet Drift) RSVP’d · 3 people', kind: 'rsvp' },
        },
        {
          at: 15000, householdId: 'qureshi', from: 'Saad Qureshi', text: 'Can’t make it this time. Can I donate for the food?', flag: 'question',
          agent: 'That’s generous, Saad. Here’s a 1-tap Sadaqah link for the dinner: masjidalnoor.org/give/family-night',
        },
        {
          at: 17500, householdId: 'qureshi', from: 'Saad Qureshi', text: 'Done — sent $100', flag: 'gift',
          agent: 'JazakAllahu khayran! Your receipt is on its way.',
          effect: give('sadaqah', 100, { householdId: 'qureshi' }), notify: { body: 'Qureshi family gave $100 Sadaqah toward the dinner', kind: 'gift' },
        },
        {
          at: 19500, householdId: 'okafor', from: 'Aisha Okafor', text: 'Can I bring my neighbor’s two kids? They just moved here.', flag: 'escalated',
          agent: 'Let me check with the masjid office — I’ll get right back to you.',
          notify: { body: 'Needs your OK: Okafor family wants to bring 2 neighbor kids', kind: 'needs-you' },
          escalate: {
            question: 'Aisha Okafor (newcomer) asks to bring her neighbor’s 2 kids, who just moved to the area. OK to add them?',
            options: [
              { id: 'yes', label: 'Yes, welcome them', isDefault: true, agentReply: 'Of course — please bring them! 2 extra seats saved for the kids.', effect: rsvp('okafor', 2, 3) },
              { id: 'no', label: 'Not this time', agentReply: 'We’re at capacity for the kids’ corner this time, but they’re very welcome at the next one. Your 3 seats are saved.', effect: rsvp('okafor', 2, 1) },
            ],
          },
        },
        {
          at: 22000, householdId: 'malik', from: 'Hamid Malik', text: 'STOP', flag: 'opt-out',
          agent: 'You’re unsubscribed from event texts. Reply START anytime.',
          effect: pipe(setPref('malik', 'events', false), feed('malik', 'alert', 'Opted out of event texts (STOP)')),
        },
        {
          at: 25000, householdId: 'bulk', from: 'Operations AI', text: '', flag: 'rsvp',
          bulk: { count: 58, label: '58 more families RSVP’d · 4 questions answered automatically' },
          effect: bulkRsvp(58, 129, 87, ['Khan · vegetarian', 'vegetarian', 'vegetarian', 'vegetarian', 'nut-free', 'nut-free', 'gluten-free', 'vegetarian']),
          notify: { body: '63 families RSVP’d in the first hour', kind: 'rsvp' },
        },
      ],
    },
    {
      type: 'recap',
      recap: (s) => {
        const e = familyNight(s);
        const n = people(e);
        return {
          title: 'Family Night · first-hour recap',
          stats: [
            { label: 'Families', value: String(e?.rsvpFamilies ?? 0) },
            { label: 'People', value: `${n} (${e?.adults ?? 0} adults · ${e?.kids ?? 0} kids)` },
            { label: 'Dietary notes', value: String(e?.dietaryNotes.length ?? 0) },
            { label: 'Opt-outs honored', value: '1' },
          ],
          bullets: [
            `Food estimate: dinner for ~${foodEstimate(n)} (5% buffer).`,
            'Reminder scheduled for Friday at 2:00 PM.',
            'The Qureshi family gave $100 Sadaqah toward the food.',
            'The Rahman family (Quiet Drift) is coming back.',
          ],
          actions: [
            { id: 'kitchen', label: 'Ask kitchen volunteers', primary: true, toast: 'Kitchen crew asked · 4 of 6 confirmed in 3 minutes' },
            { id: 'households', label: 'Open Households', toast: '' },
            { id: 'website', label: 'View on website', toast: '' },
          ],
          smsToAdmin: `Family Night update: ${e?.rsvpFamilies ?? 0} families / ${n} people so far. ${e?.dietaryNotes.length ?? 0} dietary notes, 1 question handled by you. I’ll remind everyone Friday at 2 PM. — Operations AI`,
        };
      },
    },
  ],
};

export const FAMILY_NIGHT_BANNER = BANNER;
