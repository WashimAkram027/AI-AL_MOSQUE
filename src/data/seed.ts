/**
 * Starting data for the demo (the state before Monday's chapter).
 * All names, numbers and phone numbers are fictional demo data.
 */
import type { Booking, CommPrefs, DriftSignal, EventRecord, Funds, Household, MasjidState, Prayer } from '../types';

/** The demo story runs over one week. Change the labels here if you demo on a different week. */
export const STORY = {
  week: 'Nov 30 – Dec 5, 2026',
  mon: 'Mon, Nov 30',
  wed: 'Wed, Dec 2',
  thu: 'Thu, Dec 3',
  fri: 'Fri, Dec 4',
  sat: 'Sat, Dec 5',
  masjid: 'Masjid Al-Noor',
  domain: 'masjidalnoor.org',
  smsNumber: '(903) 555-0142',
  householdsTotal: 342,
} as const;

export const PRAYERS: Prayer[] = [
  { key: 'fajr', name: 'Fajr', adhan: '5:42 AM', iqamah: '6:00 AM' },
  { key: 'dhuhr', name: 'Dhuhr', adhan: '12:35 PM', iqamah: '1:00 PM' },
  { key: 'asr', name: 'Asr', adhan: '3:48 PM', iqamah: '4:15 PM' },
  { key: 'maghrib', name: 'Maghrib', adhan: '5:28 PM', iqamah: '5:33 PM' },
  { key: 'isha', name: 'Isha', adhan: '7:00 PM', iqamah: '7:30 PM' },
  { key: 'jumuah', name: 'Jumu’ah', adhan: '1:15 PM', iqamah: '1:30 PM' },
];

const prefs = (events: boolean, janazah: boolean, digest: boolean, volunteering: boolean): CommPrefs => ({
  events,
  janazah,
  digest,
  volunteering,
});

export const HOUSEHOLDS: Household[] = [
  {
    id: 'siddiqui', name: 'Siddiqui Family', initials: 'SF', contactFirstName: 'Tariq', contactFullName: 'Tariq Siddiqui', phoneLast4: '8910',
    members: 4, parents: 'Parents: Tariq & Amina', kids: '2 children in Weekend Quran School',
    tags: ['Friday Regular', 'Ramadan Donor', 'Parking Volunteer'], segments: ['friday', 'qs', 'donor', 'volunteer'],
    prefs: prefs(true, true, true, true), textsThisWeek: 0, lifetimeGiving: 6450, zakat2026: 1250,
    feed: [
      { id: 'sf1', kind: 'nfc', text: 'Exit NFC Wall Plaque tap: $50 Zakat (Fee Covered)', at: 'Last Friday', financial: true },
      { id: 'sf2', kind: 'receipt', text: 'Auto-sent IRS 501(c)(3) Receipt #4821', at: 'Last Friday' },
    ],
  },
  {
    id: 'khan', name: 'Khan Family', initials: 'KF', contactFirstName: 'Imran', contactFullName: 'Imran Khan', phoneLast4: '2231',
    members: 5, parents: 'Parents: Imran & Sana', kids: '3 children in Weekend Quran School',
    tags: ['Quran School Parents'], segments: ['qs', 'donor'],
    prefs: prefs(true, true, false, true), textsThisWeek: 0, lifetimeGiving: 3120, zakat2026: 600,
    feed: [{ id: 'kf1', kind: 'school', text: 'Enrolled 3 children in Weekend Quran School', at: 'Sep 6' }],
  },
  {
    id: 'rahman', name: 'Rahman Family', initials: 'RF', contactFirstName: 'Omar', contactFullName: 'Omar Rahman', phoneLast4: '7710',
    members: 3, parents: 'Parents: Omar & Huda', kids: '1 child · not re-enrolled this term',
    tags: ['Ramadan Donor', 'Quiet Drift'], segments: ['drift', 'donor'],
    prefs: prefs(true, true, true, false), textsThisWeek: 1, lifetimeGiving: 4800, zakat2026: 0,
    feed: [
      { id: 'rf1', kind: 'alert', text: 'Quiet Drift: no visits or gifts since Ramadan', at: 'Auto-flagged' },
      { id: 'rf2', kind: 'gift', text: 'Ramadan gift: $500 Sadaqah', at: 'Mar 2026', financial: true },
    ],
  },
  {
    id: 'almansoor', name: 'Al-Mansoor Family', initials: 'AM', contactFirstName: 'Yusuf', contactFullName: 'Yusuf Al-Mansoor', phoneLast4: '4402',
    members: 3, parents: 'Parents: Yusuf & Leila', kids: '1 child (age 4)',
    tags: ['Newcomer Welcome Sent'], segments: ['newcomer'],
    prefs: prefs(true, true, true, true), textsThisWeek: 1, lifetimeGiving: 150, zakat2026: 0,
    feed: [{ id: 'am1', kind: 'note', text: 'Newcomer welcome text sent by Imam Kareem', at: 'Oct 30' }],
  },
  {
    id: 'hassan', name: 'Hassan Family', initials: 'HF', contactFirstName: 'Nadia', contactFullName: 'Nadia Hassan', phoneLast4: '1187',
    members: 2, parents: 'Nadia & Ali Hassan', kids: 'No children enrolled',
    tags: ['Friday Regular', 'Ramadan Donor'], segments: ['friday', 'donor'],
    prefs: prefs(true, true, true, true), textsThisWeek: 0, lifetimeGiving: 9200, zakat2026: 2400,
    feed: [{ id: 'hf1', kind: 'receipt', text: 'Auto-sent IRS 501(c)(3) Receipt #4815', at: 'Nov 13' }],
  },
  {
    id: 'farooq', name: 'Farooq Household', initials: 'FH', contactFirstName: 'Ahmed', contactFullName: 'Ahmed Farooq', phoneLast4: '5520',
    members: 6, parents: 'Parents: Ahmed & Ruqayya', kids: '2 children in Weekend Quran School',
    tags: ['Friday Regular', 'Gala Pledger'], segments: ['friday', 'qs', 'donor'],
    prefs: prefs(true, true, true, false), textsThisWeek: 0, lifetimeGiving: 12500, zakat2026: 3000,
    feed: [{ id: 'fh1', kind: 'gift', text: 'Annual Gala pledge: $2,000 · 4-month split offered', at: 'Oct 18', financial: true }],
  },
  {
    id: 'malik', name: 'Malik Household', initials: 'MH', contactFirstName: 'Hamid', contactFullName: 'Hamid Malik', phoneLast4: '3398',
    members: 4, parents: 'Parents: Hamid & Zara', kids: '2 children in Weekend Quran School',
    tags: ['Quran School Parents', 'Gala Pledger'], segments: ['qs'],
    prefs: prefs(true, true, false, false), textsThisWeek: 1, lifetimeGiving: 5300, zakat2026: 900,
    feed: [{ id: 'mh1', kind: 'sms', text: '1-tap pledge link sent ($1,200)', at: 'Yesterday', financial: true }],
  },
  {
    id: 'qureshi', name: 'Qureshi Household', initials: 'QH', contactFirstName: 'Saad', contactFullName: 'Saad Qureshi', phoneLast4: '6604',
    members: 2, parents: 'Saad & Mariam Qureshi', kids: 'No children enrolled',
    tags: ['Gala Pledger', 'Quiet Drift'], segments: ['drift', 'donor'],
    prefs: prefs(true, true, true, false), textsThisWeek: 0, lifetimeGiving: 2100, zakat2026: 0,
    feed: [{ id: 'qh1', kind: 'note', text: 'Pledge reminder scheduled for Friday', at: 'Scheduled' }],
  },
  {
    id: 'okafor', name: 'Okafor Family', initials: 'OF', contactFirstName: 'Aisha', contactFullName: 'Aisha Okafor', phoneLast4: '9045',
    members: 3, parents: 'Parents: Ibrahim & Aisha', kids: '1 child (age 6) · Quran School eligible',
    tags: ['Newcomer'], segments: ['newcomer'],
    prefs: prefs(true, true, true, true), textsThisWeek: 0, lifetimeGiving: 75, zakat2026: 0,
    feed: [{ id: 'of1', kind: 'note', text: 'Newcomer welcome text sent', at: 'Nov 20' }],
  },
];

/** Standing listings shown on the website/TV. Family Night is created by Monday's chapter. */
export const EVENTS: EventRecord[] = [
  listing('youth-basketball', 'Youth Basketball Night', 'Thu', '7:30 PM', 'Multipurpose Gym'),
  listing('tafsir', 'Saturday Morning Tafsir', 'Sat', '8:00 AM', 'Main Prayer Hall'),
  listing('quran-school', 'Weekend Quran School Open Enrollment', 'Spring Term', '—', 'Education Wing'),
];

function listing(id: string, title: string, dateLabel: string, startLabel: string, place: string): EventRecord {
  return {
    id, title, dateLabel, startLabel, place, status: 'live', invitedHouseholds: 0, rsvpFamilies: 0, adults: 0, kids: 0,
    dietaryNotes: [], onWebsite: true, onLobbyTv: true,
  };
}

export const FUNDS: Funds = { zakat: 14200, sadaqah: 8950, operations: 11400, roof: 42800 };

export const BOOKINGS: Booking[] = [
  { id: 'b1', title: 'Nikah Ceremony', detail: 'Sat Dec 12 · 2:00 PM · Imam Kareem Available · $250 Deposit Paid', status: 'pending', source: 'web', day: 'Sat Dec 12', start: '2:00 PM', durationMin: 120, imamRequired: true },
  { id: 'b2', title: 'Main Community Hall Rental', detail: 'Sun Dec 20 · 4 hrs · 150 Capacity · $450 Deposit Held', status: 'pending', source: 'web', day: 'Sun Dec 20', start: '2:00 PM', durationMin: 240 },
  { id: 'b3', title: 'Private Imam Counseling', detail: 'Thu Dec 10 · 4:30 PM · Confidential Slot', status: 'confirmed', source: 'web', confidential: true },
  // Wednesday's schedule change makes this one overlap the new Isha time (7:15 PM).
  { id: 'b4', title: 'Private Imam Counseling', detail: 'Sat Dec 5 · 6:45 PM · Confidential Slot', status: 'confirmed', source: 'office', confidential: true, day: 'Sat Dec 5', start: '6:45 PM', durationMin: 45, imamRequired: true },
];

export const DRIFT: DriftSignal[] = [
  { id: 'qs', text: '11 families from last semester’s Weekend Quran School haven’t re-enrolled yet.', count: 11, resolved: false },
  { id: 'donors', text: '18 donors from last Ramadan haven’t contributed yet this year.', count: 18, resolved: false },
];

export function initialState(): MasjidState {
  // Deep copy so resets never share references with the constants above.
  return JSON.parse(
    JSON.stringify({
      prayers: PRAYERS,
      households: HOUSEHOLDS,
      events: EVENTS,
      funds: FUNDS,
      campaigns: [
        { id: 'roof', title: 'Roof & Solar Campaign', fund: 'roof', goal: 60000, raised: 42800, donors: 211, status: 'live', onWebsite: true, onLobbyTv: false },
      ],
      pledges: [
        { id: 'p-farooq', householdId: 'farooq', name: 'Farooq Household', amount: 2000, status: 'Friendly 4-Month Split Offered', tone: 'gold' },
        { id: 'p-malik', householdId: 'malik', name: 'Malik Household', amount: 1200, status: '1-Tap Link Sent', tone: 'em' },
        { id: 'p-qureshi', householdId: 'qureshi', name: 'Qureshi Household', amount: 1000, status: 'Scheduled Reminder Fri', tone: 'mut' },
      ],
      bookings: BOOKINGS,
      driftSignals: DRIFT,
      threads: {},
      adminInbox: [],
      nextReceipt: 4822,
      janazah: { active: false, name: 'Brother Abdul-Hakim Yusuf', time: 'Today after Asr · 4:15 PM', place: 'Main Prayer Hall' },
      conciergeFacts: [
        'Taraweeh childcare (ages 3–9) runs in Room 104 from 7:15 PM.',
        'Weekend Quran School: ages 6–14, $45/mo, sibling discounts automatic.',
        'Main Community Hall: 150 capacity, $450 refundable deposit.',
      ],
    } satisfies MasjidState),
  );
}
