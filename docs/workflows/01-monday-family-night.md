# 01 · Monday — Launch Friday Family Night

Script: `src/workflows/monFamilyNight.ts` · Story clock starts **Mon 10:00 AM** · ~2.5 min live.

## Talk track (presenter)

> "Imam Kareem just confirmed Family Night with the board. Normally that's a flyer, a WhatsApp blast,
> a website edit and someone counting replies. Watch — he just says it."

1. Click the **mic** (or type). "Listening…" → the sentence types itself → **Send**.
2. "It's not guessing — it checked the prayer schedule, the hall calendar, and who's allowed to get a text."
3. Tap **Dinner provided**. "It asks one question when it genuinely needs to."
4. "Here's everything, ready to go — nothing leaves until he approves." Say "make it a bit warmer" (mic
   again) → banner + text revise. Tap **Approve & Send**.
5. "Website, Lobby TV, 214 personal texts." Point at the phones: "This is Tariq's phone."
6. Replies stream in. Call out: the question answered, the **Rahman family is back** (quiet drift),
   the **donation instead of attending**, the **STOP honored**, and the one it **asks you about**.
7. Approve the Okafor request. "It never decides judgment calls for you."
8. Recap + the text on the Imam's phone. Optional: **Ask kitchen volunteers**, **View on website**.

## Beats & expected UI

| # | Step | Thread | Live Work panel | Elsewhere |
|---|---|---|---|---|
| 1 | user prompt (voice) | right bubble with mic glyph | "Understanding your request" | — |
| 2 | plan (5 items, ~3.6s) | checklist with source chips | big checklist | ActivityStrip on Website & TV + Households |
| 3 | ask `food` | 3 chips | the question + draft banner skeleton | — |
| 4 | package | banner + SMS bubble + destinations + guardrails, **Approve & Send** | full banner with Website / Lobby TV preview toggle | — |
| 4b | revision "warmer…" | card → v2, gold ring on changed lines; note "Updated — warmer wording…" | banner updates | — |
| 5 | execute (5 tasks, counter 0→214) | progress rows | "Going live" tiles | **Website hero** switches to the banner; **Lobby TV** adds the slide; Households feeds get "Invited…" |
| 6 | stream (10 replies over ~25s) | live replies card | counters: families / people / adults·kids / dietary | **Family phone** follows each replier; **Admin phone** gets pushes; Households feeds update |
| 6b | escalation (Okafor) | red "Needs you" card | pinned at top | Admin phone: red "Needs your OK…" |
| 7 | (after stream) waiting note | "waiting on your decision" | — | status pill "Waiting for you" |
| 8 | recap | stats 63 · 238 · 9 · 1 | recap large + shortcuts | Admin phone: recap text; timeline: Mon ✓, Wed selected |

## What each screen shows afterwards

| Screen | Shows |
|---|---|
| Website home | Family Night banner hero (or the revised/variant one), "63 families · 238 people RSVP'd", Reserve via Text |
| Lobby TV | Family Night slide in rotation with live RSVP count |
| Board Pulse | Family Night card: 63 / 238 / 141 adults · 97 kids / 9 dietary / food ~250 |
| Households | Siddiqui feed: invited → RSVP 5 → dietary note; Rahman: "Re-engaged…"; Malik: events toggle OFF + "Opted out" |
| Finances | Sadaqah +$100 (Qureshi) and receipt #4822 in his feed |
| Website & TV tab | ActivityStrip; bookings unchanged |

## Acceptance

- [ ] Works with typed input, chip, and mic; any phrasing containing "family night", "banner" or "invite" starts it.
- [ ] Answering "Potluck" changes the banner subtitle/footer and the SMS before the package appears.
- [ ] Revision request changes banner + SMS (v2) and the **approved** version is what the website shows.
- [ ] Pause freezes everything; 2×/4× speeds it up; Skip jumps to the next gate; nothing breaks.
- [ ] Declining the Okafor request saves 3 seats instead of 5 (kids 95, people 236) and the recap reflects it.
- [ ] Bilal sees "Contribution recorded · amount restricted" for the Qureshi gift.
