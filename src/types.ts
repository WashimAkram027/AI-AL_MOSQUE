/**
 * Domain + UI types for the MasjidOS demo.
 *
 * One rule drives the whole demo: there is ONE in-memory `MasjidState`.
 * Every surface (Admin OS tabs, public website, Lobby TV, phones) is a pure
 * view of it, and every workflow step changes it only through `Effect`s.
 * That is what makes "the agent did X" visibly ripple across the product.
 */

// ---------- navigation ----------
export type Surface = 'signin' | 'admin' | 'web' | 'tv' | 'split';
export type Role = 'imam' | 'fatima' | 'bilal';
export type AdminTab = 'ops' | 'pulse' | 'households' | 'finances' | 'webtv';
export type WebPage = 'home' | 'prayer' | 'events' | 'bookings' | 'give';

// ---------- prayer schedule ----------
export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'jumuah';
export interface Prayer {
  key: PrayerKey;
  name: string;
  /** Adhan time, or the Khutbah time for Jumu'ah. Format "5:28 PM". */
  adhan: string;
  iqamah: string;
}

// ---------- households (Living Household CRM) ----------
export type Segment = 'friday' | 'qs' | 'drift' | 'newcomer' | 'donor' | 'volunteer';
export interface CommPrefs {
  events: boolean;
  janazah: boolean;
  digest: boolean;
  volunteering: boolean;
}
export type FeedKind = 'sms' | 'rsvp' | 'gift' | 'receipt' | 'nfc' | 'checkin' | 'note' | 'alert' | 'school';
export interface FeedItem {
  id: string;
  kind: FeedKind;
  text: string;
  /** Story-time label, e.g. "Mon 10:07 AM" or "Last Friday". */
  at: string;
  /** Financial entries are masked for the Coordinator role (Brother Bilal). */
  financial?: boolean;
}
export interface Household {
  id: string;
  name: string; // "Siddiqui Family"
  initials: string;
  contactFirstName: string; // who receives texts: "Tariq"
  contactFullName: string;
  phoneLast4: string;
  members: number;
  parents: string;
  kids: string;
  tags: string[];
  segments: Segment[];
  prefs: CommPrefs;
  /** Texts received this week; weekly cap is 2 (Janazah/Urgent bypasses). */
  textsThisWeek: number;
  lifetimeGiving: number;
  zakat2026: number;
  feed: FeedItem[];
}

// ---------- events ----------
export type EventStatus = 'draft' | 'live' | 'done';
export interface BannerSpec {
  variant: 'emerald' | 'cream' | 'night';
  eyebrow: string;
  title: string;
  subtitle: string;
  details: string; // "Fri, Dec 4 · 5:45 PM (after Maghrib) · Main Community Hall"
  footer: string; // "Free · Kids' corner · RSVP by text"
}
export interface EventRecord {
  id: string;
  title: string;
  dateLabel: string; // "Fri, Dec 4"
  startLabel: string; // "5:45 PM"
  /** Event start is tied to a prayer: start = iqamah + offsetMin. */
  anchor?: { prayer: PrayerKey; offsetMin: number };
  place: string;
  status: EventStatus;
  invitedHouseholds: number;
  rsvpFamilies: number;
  adults: number;
  kids: number;
  dietaryNotes: string[];
  attendedFamilies?: number;
  walkIns?: number;
  banner?: BannerSpec;
  /** Where the banner is live. */
  onWebsite: boolean;
  onLobbyTv: boolean;
}

// ---------- money ----------
export interface Funds {
  zakat: number; // restricted
  sadaqah: number;
  operations: number;
  roof: number;
}
export interface Campaign {
  id: string;
  title: string;
  fund: keyof Funds;
  goal: number;
  raised: number;
  donors: number;
  status: 'draft' | 'live' | 'met' | 'closed';
  onWebsite: boolean;
  onLobbyTv: boolean;
}
export interface Pledge {
  id: string;
  householdId: string;
  name: string;
  amount: number;
  status: string;
  tone: 'gold' | 'em' | 'mut' | 'ok';
}

// ---------- bookings ----------
export interface Booking {
  id: string;
  title: string;
  detail: string;
  status: 'pending' | 'approved' | 'confirmed' | 'moved';
  source: 'web' | 'office';
  confidential?: boolean;
  /** For conflict checks against iqamah times. */
  day?: string;
  start?: string;
  durationMin?: number;
  imamRequired?: boolean;
}

// ---------- phones ----------
export interface SmsMessage {
  id: string;
  from: 'masjid' | 'family';
  text: string;
  at: string;
}
/** The family phone on screen shows ONE thread (default: Siddiqui). */
export interface SmsThread {
  householdId: string;
  messages: SmsMessage[];
}
export interface AdminNotification {
  id: string;
  /** Lock-screen style title, e.g. "Operations AI". */
  title: string;
  body: string;
  at: string;
  kind: 'rsvp' | 'needs-you' | 'recap' | 'gift' | 'alert' | 'info';
}

// ---------- Board Pulse ----------
export interface DriftSignal {
  id: string;
  text: string;
  count: number;
  resolved: boolean;
  resolvedNote?: string;
}

// ---------- the one shared state ----------
export interface MasjidState {
  prayers: Prayer[];
  households: Household[];
  events: EventRecord[];
  funds: Funds;
  campaigns: Campaign[];
  pledges: Pledge[];
  bookings: Booking[];
  driftSignals: DriftSignal[];
  /** SMS threads keyed by household id. */
  threads: Record<string, SmsThread>;
  adminInbox: AdminNotification[];
  nextReceipt: number;
  janazah: { active: boolean; name: string; time: string; place: string };
  /** Facts the website concierge can answer from (agent adds to this). */
  conciergeFacts: string[];
}

/** Context handed to every effect by the engine (or by `foldChapter`). */
export interface EffectCtx {
  /** Story-time label for anything the effect records, e.g. "Mon 10:07 AM". */
  at: string;
  /** Deterministic id factory for new records. */
  id: (prefix?: string) => string;
  /** Answers given so far in this chapter run: askStepId -> optionId. */
  answers: Record<string, string>;
  /** The package as approved (after answers + chat revisions), if any. */
  approved?: import('./engine/types').PackageSpec;
}

/** The only way workflows mutate the world. Must be pure (return a new state). */
export type Effect = (s: MasjidState, ctx: EffectCtx) => MasjidState;
