/**
 * CHAPTER 3 — Thursday: ask regular donors to sponsor Friday's dinner.
 * The key moment: a donor asks to use Zakat; the agent enforces fund rules and offers Sadaqah.
 * Talk track + UI notes: docs/workflows/03-thursday-sponsor-dinner.md
 */
import type { Effect } from '../types';
import type { Chapter } from '../engine/types';
import { STORY } from '../data/seed';
import { usd0 } from '../lib/money';
import { DINNER_CAMPAIGN, bulkGive, familyNight, feed, give, learnFact, people, pipe } from './fx';

const ASK =
  'As-Salaamu Alaikum [First Name], 238 people are coming to Friday Family Night, alhamdulillah! Would you help sponsor the dinner? $25 feeds a family, $100 feeds a table. 1-tap: masjidalnoor.org/give/family-night — Masjid Al-Noor';

const createCampaign: Effect = (s) => ({
  ...s,
  campaigns: [
    // Qureshi's Monday gift ($100 Sadaqah toward the food) is counted toward the goal.
    { id: DINNER_CAMPAIGN, title: 'Sponsor Family Night Dinner', fund: 'sadaqah', goal: 1200, raised: 100, donors: 1, status: 'live', onWebsite: true, onLobbyTv: true },
    ...s.campaigns.filter((c) => c.id !== DINNER_CAMPAIGN),
  ],
});

const textDonors: Effect = (s, ctx) =>
  ['hassan', 'farooq', 'khan', 'siddiqui'].reduce((acc, id) => feed(id, 'sms', 'Asked to sponsor the Family Night dinner (text)')(acc, ctx), s);

export const thuSponsorDinner: Chapter = {
  id: 'thu-sponsor-dinner',
  order: 3,
  kind: 'story',
  dayShort: 'Thu',
  dayLabel: STORY.thu,
  clockStart: '11:00 AM',
  title: 'Sponsor the dinner',
  showcases: ['finances', 'ops', 'webtv'],
  prompt: 'Ask our regular donors to sponsor Friday’s dinner — we need about $1,200.',
  match: [/\b(sponsor\w*|donors?|dinner|fundrais\w*)\b/i],
  steps: [
    {
      type: 'plan',
      title: 'Planning the dinner sponsorship',
      items: [
        { label: 'Estimating the cost', result: '238 people × $5 catering quote ≈ $1,190 → goal $1,200', source: 'Events', ms: 700 },
        { label: 'Checking fund rules', result: 'Community dinner → Sadaqah (unrestricted). Zakat is not eligible.', source: 'Fund rules', ms: 800 },
        { label: 'Choosing donors', result: '40 regular Sadaqah donors · skipped 6 who gave this week · Zakat-only donors excluded', source: 'Households', ms: 800 },
        { label: 'Counting what’s already in', result: '$100 given by the Qureshi family on Monday', source: 'Ledger', ms: 600 },
      ],
    },
    {
      type: 'package',
      spec: {
        id: 'pkg-sponsor-dinner',
        title: 'Ready to send: Dinner sponsorship',
        summary: 'Goal $1,200 · Sadaqah · 2 waves of 20 donors · auto-stop at goal',
        campaign: { title: 'Sponsor Family Night Dinner', raised: 100, goal: 1200, note: '$25 feeds a family · $100 feeds a table' },
        sms: { label: 'Sponsorship ask', audience: 'First wave: 20 regular donors', text: ASK },
        destinations: ['Website giving bar', 'Lobby TV thermometer', 'Give page: featured fund', '20 personal texts (wave 1)'],
        guardrails: ['Gifts land in Sadaqah — never Zakat', 'Second wave only if the goal isn’t met', 'Instant 501(c)(3) receipt for every gift'],
        approveLabel: 'Approve & Send',
      },
    },
    {
      type: 'execute',
      title: 'Launching the sponsorship',
      tasks: [
        { label: 'Creating the Sadaqah campaign', ms: 500, effect: createCampaign },
        { label: 'Adding the thermometer to website & Lobby TV', ms: 600 },
        { label: 'Texting the first wave of 20 donors', ms: 1400, count: { to: 20, unit: 'texts' }, effect: textDonors },
      ],
      doneSay: 'The ask is out. Gifts will show up live on the website and the Lobby TV.',
    },
    {
      type: 'stream',
      title: 'Live gifts · dinner sponsorship',
      replies: [
        {
          at: 1200, householdId: 'hassan', from: 'Ali Hassan', text: '$100 for a table', flag: 'gift',
          agent: 'JazakAllahu khayran, Ali! Your receipt is on its way.',
          effect: give('sadaqah', 100, { householdId: 'hassan', campaignId: DINNER_CAMPAIGN }), notify: { body: 'Hassan family: $100 for the dinner', kind: 'gift' },
        },
        { at: 3200, householdId: 'farooq', from: 'Ahmed Farooq', text: 'Put us down for $250', flag: 'gift', agent: 'May Allah reward you, Ahmed. Here’s your 1-tap link — it’s pre-filled for $250.' },
        {
          at: 4800, householdId: 'farooq', from: 'Ahmed Farooq', text: 'Paid', flag: 'gift', agent: 'Received — receipt sent. JazakAllahu khayran!',
          effect: give('sadaqah', 250, { householdId: 'farooq', campaignId: DINNER_CAMPAIGN }), notify: { body: 'Farooq household: $250 for the dinner', kind: 'gift' },
        },
        {
          at: 6500, householdId: 'khan', from: 'Imran Khan', text: 'Use my Zakat for this, $200', flag: 'fund-rule',
          agent: 'JazakAllahu khayran, Imran. Zakat has to reach eligible recipients, so it can’t cover a community dinner. Would you like to give the $200 as Sadaqah instead, or keep it in the Zakat fund for families in need?',
          notify: { body: 'Fund rule applied: a Zakat gift for the dinner was redirected to Sadaqah (donor asked)', kind: 'info' },
        },
        {
          at: 9000, householdId: 'khan', from: 'Imran Khan', text: 'Sadaqah is fine', flag: 'gift', agent: 'Done — $200 to Sadaqah for the dinner. Receipt sent.',
          effect: give('sadaqah', 200, { householdId: 'khan', campaignId: DINNER_CAMPAIGN }),
        },
        {
          at: 11000, householdId: 'siddiqui', from: 'Tariq Siddiqui', text: '(Tapped the exit NFC plaque · $50)', flag: 'gift', agent: 'JazakAllahu khayran, Tariq — $50 Sadaqah toward the dinner. Receipt sent.',
          effect: give('sadaqah', 50, { householdId: 'siddiqui', campaignId: DINNER_CAMPAIGN, via: 'nfc' }),
        },
        {
          at: 13500, householdId: 'bulk', from: 'Operations AI', text: '', flag: 'gift',
          bulk: { count: 14, label: '14 more donors gave $640 · goal met → second wave cancelled' },
          effect: pipe(bulkGive('sadaqah', 640, 14, DINNER_CAMPAIGN), learnFact('The Family Night dinner is fully sponsored by the community.')),
          notify: { body: 'Dinner fully sponsored: $1,340 of $1,200 · stopped the ask', kind: 'gift' },
        },
      ],
    },
    {
      type: 'recap',
      recap: (s) => {
        const c = s.campaigns.find((x) => x.id === DINNER_CAMPAIGN);
        const raised = c?.raised ?? 0;
        return {
          title: 'Dinner fully sponsored',
          stats: [
            { label: 'Raised', value: `${usd0(raised)} of ${usd0(c?.goal ?? 1200)}`, financial: true },
            { label: 'Donors', value: String(c?.donors ?? 0) },
            { label: 'Fund', value: 'Sadaqah only' },
            { label: 'Zakat requests redirected', value: '1' },
          ],
          bullets: [
            `${usd0(Math.max(0, raised - (c?.goal ?? 0)))} over goal stays in Sadaqah for the next community meal.`,
            'Second wave cancelled automatically — 20 donors never got a text they didn’t need.',
            `Covers dinner for ${people(familyNight(s))} people.`,
          ],
          actions: [
            { id: 'thanks', label: 'Schedule thank-you texts for Saturday', primary: true, toast: 'Thank-you texts scheduled for Saturday 10:00 AM' },
            { id: 'finances', label: 'Open Finances', toast: '' },
          ],
          smsToAdmin: `Dinner sponsorship complete: ${usd0(raised)} from ${c?.donors ?? 0} donors, all Sadaqah. One Zakat request was redirected with the donor’s OK. — Operations AI`,
        };
      },
    },
  ],
};
