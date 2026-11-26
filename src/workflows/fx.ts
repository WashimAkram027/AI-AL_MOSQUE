/**
 * Small, pure effect builders used by the workflow scripts.
 * Each returns an `Effect` = (state, ctx) => new state. Compose with `pipe`.
 */
import type { AdminNotification, BannerSpec, Effect, EventRecord, FeedKind, Funds, Household, MasjidState, PrayerKey } from '../types';
import { usd0 } from '../lib/money';

export const FAMILY_NIGHT = 'family-night';
export const DINNER_CAMPAIGN = 'family-night-dinner';

export const pipe =
  (...effects: (Effect | undefined)[]): Effect =>
  (s, ctx) =>
    effects.reduce((acc, e) => (e ? e(acc, ctx) : acc), s);

const mapHousehold = (s: MasjidState, id: string, fn: (h: Household) => Household): MasjidState => ({
  ...s,
  households: s.households.map((h) => (h.id === id ? fn(h) : h)),
});

const mapEvent = (s: MasjidState, id: string, fn: (e: EventRecord) => EventRecord): MasjidState => ({
  ...s,
  events: s.events.map((e) => (e.id === id ? fn(e) : e)),
});

/** Prepend an entry to a household's auto-enriched activity feed. */
export const feed =
  (householdId: string, kind: FeedKind, text: string, financial = false): Effect =>
  (s, ctx) =>
    mapHousehold(s, householdId, (h) => ({ ...h, feed: [{ id: ctx.id('feed'), kind, text, at: ctx.at, financial }, ...h.feed] }));

/** Add a text to the SMS thread shown on the family phone. */
export const sms =
  (householdId: string, from: 'masjid' | 'family', text: string): Effect =>
  (s, ctx) => {
    const t = s.threads[householdId] ?? { householdId, messages: [] };
    return { ...s, threads: { ...s.threads, [householdId]: { ...t, messages: [...t.messages, { id: ctx.id('sms'), from, text, at: ctx.at }] } } };
  };

/** Push notification on the admin's phone (newest first). */
export const notifyAdmin =
  (body: string, kind: AdminNotification['kind'] = 'info', title = 'Operations AI'): Effect =>
  (s, ctx) => ({ ...s, adminInbox: [{ id: ctx.id('ntf'), title, body, at: ctx.at, kind }, ...s.adminInbox] });

export const createEvent =
  (event: EventRecord): Effect =>
  (s) => ({ ...s, events: [event, ...s.events.filter((e) => e.id !== event.id)] });

export const patchEvent =
  (id: string, patch: Partial<EventRecord> | ((e: EventRecord) => Partial<EventRecord>)): Effect =>
  (s) =>
    mapEvent(s, id, (e) => ({ ...e, ...(typeof patch === 'function' ? patch(e) : patch) }));

export const patchBanner =
  (id: string, patch: Partial<BannerSpec>): Effect =>
  (s) =>
    mapEvent(s, id, (e) => (e.banner ? { ...e, banner: { ...e.banner, ...patch } } : e));

/** A family RSVP to Family Night: updates the event counters and the household feed. */
export const rsvp =
  (householdId: string, adults: number, kids: number): Effect =>
  (s, ctx) =>
    pipe(
      patchEvent(FAMILY_NIGHT, (e) => ({ rsvpFamilies: e.rsvpFamilies + 1, adults: e.adults + adults, kids: e.kids + kids })),
      feed(householdId, 'rsvp', `Text RSVP confirmed: ${adults + kids} for Friday Family Night (${adults} adults, ${kids} kids)`),
    )(s, ctx);

/** Bulk RSVPs that arrive as one aggregate row. */
export const bulkRsvp =
  (families: number, adults: number, kids: number, dietary: string[] = []): Effect =>
  (s) =>
    mapEvent(s, FAMILY_NIGHT, (e) => ({
      ...e,
      rsvpFamilies: e.rsvpFamilies + families,
      adults: e.adults + adults,
      kids: e.kids + kids,
      dietaryNotes: [...e.dietaryNotes, ...dietary],
    }));

export const dietary =
  (note: string, householdId?: string): Effect =>
  (s, ctx) => {
    const withNote = mapEvent(s, FAMILY_NIGHT, (e) => ({ ...e, dietaryNotes: [...e.dietaryNotes, note] }));
    return householdId ? feed(householdId, 'note', `Dietary note for Family Night: ${note}`)(withNote, ctx) : withNote;
  };

export const setPref =
  (householdId: string, key: keyof Household['prefs'], value: boolean): Effect =>
  (s) =>
    mapHousehold(s, householdId, (h) => ({ ...h, prefs: { ...h.prefs, [key]: value } }));

/** Count one outbound text against each household's weekly cap. */
export const countTexts =
  (householdIds: string[]): Effect =>
  (s) => ({
    ...s,
    households: s.households.map((h) => (householdIds.includes(h.id) ? { ...h, textsThisWeek: Math.min(2, h.textsThisWeek + 1) } : h)),
  });

/**
 * Record a gift: fund total, optional campaign, household giving + feed, receipt number.
 * Zakat is never allowed for community events — scripts must route to sadaqah.
 */
export const give =
  (fund: keyof Funds, amount: number, opts: { householdId?: string; campaignId?: string; via?: string } = {}): Effect =>
  (s, ctx) => {
    const receipt = s.nextReceipt;
    let next: MasjidState = {
      ...s,
      nextReceipt: receipt + 1,
      funds: { ...s.funds, [fund]: s.funds[fund] + amount },
      campaigns: s.campaigns.map((c) =>
        c.id === opts.campaignId ? { ...c, raised: c.raised + amount, donors: c.donors + 1, status: c.raised + amount >= c.goal ? 'met' : c.status } : c,
      ),
    };
    if (opts.householdId) {
      next = mapHousehold(next, opts.householdId, (h) => ({
        ...h,
        lifetimeGiving: h.lifetimeGiving + amount,
        zakat2026: fund === 'zakat' ? h.zakat2026 + amount : h.zakat2026,
      }));
      const label = fund === 'sadaqah' ? 'Sadaqah' : fund === 'zakat' ? 'Zakat' : fund === 'operations' ? 'Operations' : 'Roof & Building';
      next = feed(opts.householdId, opts.via === 'nfc' ? 'nfc' : 'gift', `${opts.via === 'nfc' ? 'Exit NFC plaque tap' : 'Gift'}: ${usd0(amount)} ${label}${opts.campaignId === DINNER_CAMPAIGN ? ' · Family Night dinner' : ''}`, true)(next, ctx);
      next = feed(opts.householdId, 'receipt', `Auto-sent IRS 501(c)(3) Receipt #${receipt}`)(next, ctx);
    }
    return next;
  };

/** Bulk gifts that arrive as one aggregate row (no household attribution). */
export const bulkGive =
  (fund: keyof Funds, amount: number, donors: number, campaignId?: string): Effect =>
  (s) => ({
    ...s,
    nextReceipt: s.nextReceipt + donors,
    funds: { ...s.funds, [fund]: s.funds[fund] + amount },
    campaigns: s.campaigns.map((c) =>
      c.id === campaignId ? { ...c, raised: c.raised + amount, donors: c.donors + donors, status: c.raised + amount >= c.goal ? 'met' : c.status } : c,
    ),
  });

export const setPrayer =
  (key: PrayerKey, field: 'adhan' | 'iqamah', value: string): Effect =>
  (s) => ({ ...s, prayers: s.prayers.map((p) => (p.key === key ? { ...p, [field]: value } : p)) });

export const patchBooking =
  (id: string, patch: Partial<MasjidState['bookings'][number]>): Effect =>
  (s) => ({ ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) });

export const learnFact =
  (fact: string): Effect =>
  (s) => ({ ...s, conciergeFacts: [...s.conciergeFacts.filter((f) => f !== fact), fact] });

export const patchDrift =
  (id: string, patch: Partial<MasjidState['driftSignals'][number]>): Effect =>
  (s) => ({ ...s, driftSignals: s.driftSignals.map((d) => (d.id === id ? { ...d, ...patch } : d)) });

export const addHousehold =
  (h: Household): Effect =>
  (s) => ({ ...s, households: [...s.households.filter((x) => x.id !== h.id), h] });

/** Family Night helpers shared by several chapters. */
export const familyNight = (s: MasjidState) => s.events.find((e) => e.id === FAMILY_NIGHT);
export const people = (e?: EventRecord) => (e ? e.adults + e.kids : 0);
/** Food estimate: headcount + 5% buffer, rounded up to the nearest 10. */
export const foodEstimate = (n: number) => Math.ceil((n * 1.05) / 10) * 10;
