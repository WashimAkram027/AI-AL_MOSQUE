# MasjidOS Agentic Demo — Screen & Behavior Spec

Visual source of truth: `docs/stitch/*.html` (approved Google Stitch screens) + `docs/design-system.md`.
Behavior source of truth: `src/workflows/*.ts` (copy, timings, effects) and `src/engine/types.ts`.
This document says **what each screen must show and how it reacts**. Section numbers are referenced
from placeholders in the code.

---

## 1. Story & goal

A first-client demo for **Masjid Al-Noor**. Presenter: the founder, driving a laptop in a boardroom or
on a call. Audience: an Imam and board members. Goal: show that MasjidOS is an **agent that runs the
masjid's operations from one sentence**, with the human approving every outbound action — not another
dashboard to learn.

One storyline, **Friday Family Night**, across one week (`STORY` in `src/data/seed.ts`):

1. **Mon** — Imam says "Friday Family Night is confirmed, create a banner and send the invitation." The
   agent plans, asks *dinner or potluck?*, shows a banner + text for approval, publishes to the website
   and Lobby TV, texts 214 households, then handles replies (RSVPs, a question, a donation offer, an
   opt-out) and escalates one judgment call. Recap: 63 families / 238 people.
2. **Wed** — "Maghrib Iqamah moves to 5:40 and Isha to 7:15." The agent validates, finds everything that
   depends on those times (Family Night start, TV countdown, website, concierge, a confidential counseling
   booking), proposes one change set, and after approval fixes all of it and texts the 63 RSVP'd families.
3. **Thu** — "Ask our regular donors to sponsor Friday's dinner." Sadaqah campaign with a live thermometer
   on the website + TV. A donor asks to use Zakat; the agent explains the fund rule and redirects to
   Sadaqah with the donor's OK. Goal met → second wave cancelled automatically.
4. **Sat** — The agent reports back **on its own**: attendance vs RSVP, 4 new families, 3 drift families
   back, books closed with a surplus; records updated; one-tap follow-ups.
5. **Any time** — Emergency Janazah alert interrupt.

Target length: ~10 minutes (see `docs/DEMO_SCRIPT.md`).

---

## 2. Demo Controls bar (presenter chrome) — `components/DemoBar.tsx` ✅ starter exists

Dark charcoal bar, sticky top, hideable to a pill (bottom-left). Not product UI — keep it visually distinct.

- **Surfaces:** Role Sign-In · Admin OS · Public Website · Lobby TV (16:9) · Web ↔ TV split.
- **Story timeline:** Mon · Wed · Thu · Sat chips. Done chapters show a check; the selected/next chapter is
  gold. Clicking calls `runner.jumpTo(id)`: the world is rebuilt as if earlier chapters ran with default
  answers, the thread is cleared, and Saturday (proactive) starts by itself.
- **Story clock** (mono), **Pause/Play**, **Speed** 1×/2×/4×, **Skip** (fast-forward to the next gate),
  **Phones** toggle, **Reset** (back to Monday 10:00 AM), **Hide**.
- M4 polish: a small "Janazah" button here that fires the interrupt (`runner.submit(janazah.prompt,'chip')`).

---

## 3. Operations AI — the hero (`surfaces/admin/tabs/OperationsAI.tsx`) 🔨 M1

### 3.1 Layout

Desktop (≥1280px): three zones inside the Admin OS main area, phones docked at the far right (§5).

```
| Sidebar | Conversation (thread + composer) ~55% | Live Work panel ~45% | Phones |
```

- **Header row:** title "Operations AI", sub "Ask in plain English. Every outbound action waits for your
  approval.", status pill (`Idle` / `Working…` / `Waiting for you` / `Done`) from `story.status`, and the
  story clock.
- **Suggestion chips** above the thread: one per chapter (`ALL_CHAPTERS`) — label = chapter title, click =
  `runner.submit(chapter.prompt, 'chip')`. Completed chapters show a check and are disabled. Janazah chip
  uses the red tint.
- **Thread** (left) renders `AgentItem`s in order (§3.2). Auto-scroll to newest.
- **Composer:** pill input, **mic button** (simulated: `runner.listen()` → gold button with animated
  4-bar wave + placeholder "Listening…" for ~1.4s, then the utterance types itself into the input — the
  presenter then presses Send), send button. Enter submits. While a package is in review, the mic
  "says" the revision example ("Make it a bit warmer, and invite families to bring a dessert.").

### 3.2 Thread cards (one per `AgentItem.kind`)

All agent cards: white card, 1px `light-outline`, 16px radius, `shadow-card`, enter with `animate-rise`.
Small header "✦ OPERATIONS AI" in `label-sm` gold-dark uppercase where it's a message.

| kind | Design |
|---|---|
| `user` | Right-aligned emerald bubble (`bg-light-primary`, radius 16/16/6/16). Under it, `label-sm` "Imam Kareem · Admin" and a tiny mic glyph when `via==='voice'`. |
| `note` | Left bubble. `tone: success` → leading green check; `warning` → gold-tint background; `danger` → red-tint. |
| `plan` | Card titled with a spinner while running → check when done. Each item: status icon (pending dot / spinner / green check), **label** bold, result in `body-sm` variant color once done, and a **source chip** (`pill-muted`, e.g. "Prayer times", "Households") on the right. Items reveal one by one — this is the "watch it think" moment. |
| `ask` | Gold top accent bar. Question in `title-md`. Options as large tap chips (`btn-secondary`); after answering, the chosen chip turns emerald with a check, others disabled. |
| `package` | The approval card. Gold accent bar; title + `pill-gold "Human Approval"` (→ `pill-ok "Approved"`). Body in two columns: **left** = rendered **Banner** (§3.4) or **Diff table** (before → after, strike-through old) or **Campaign thermometer card**; **right** = SMS preview inside a mini phone bubble (`sb-a` style) with audience line, then `extraSms` if present. Below: **Publishes to** list (icons: globe, tv, message, sparkles, clock) and **Guardrails** list with green shield checks. Footer: primary `approveLabel` (danger red when `tone==='danger'`), secondary "Edit in chat" (focuses the composer and pre-fills nothing). Version badge "Revised · v2" when `version>1`; highlight what changed with a 1.8s gold ring. |
| `exec` | Title + progress rows: spinner → check, label, and for counted tasks an animated mono counter `147 / 214 texts` with a thin emerald bar. |
| `stream` | "Live replies" card with a pulsing sync dot while `!done`. Each entry is a compact SMS exchange: avatar initials, family name, mono time, their text in a grey bubble, the agent's reply in an emerald bubble, and a flag pill (`rsvp` emerald "RSVP", `question` "Answered", `gift` gold "Gift", `escalated` red-tint "Needs you", `opt-out` muted "Opted out", `fund-rule` gold "Fund rule", `ack` muted "Acknowledged"). `bulk` entries render as one summary row with a stacked-avatars glyph. Newest at the bottom, max-height with internal scroll. |
| `escalation` | Red-tint "Needs you" card: who + question, two buttons (default emphasised). After deciding: collapses to a one-line "You approved: …" row. Also pinned in the Live Work panel until decided. |
| `recap` | Emerald header band with title; 4–6 **stat tiles** (big tabular numbers; mask `financial` stats for Bilal as "Restricted"); bullet list; action buttons (primary first). Done actions show a check and disable. |
| `blocked` | Red-tint inline alert with alert-triangle icon — used by the Wednesday guard ("Iqamah can't be before Adhan"). |

### 3.3 Live Work panel (right zone)

A context panel that always shows **the artifact of the current step**, larger than in the thread:

- idle → "What I can do" list of the 4 chapters with day labels + "Try the mic" hint.
- plan running → big checklist mirror with source chips.
- ask/package → the full-size **Banner** (or diff / thermometer) with a toggle "Website · Lobby TV" to
  preview how it will look on each surface (render the TV variant on dark emerald 16:9).
- exec → a **"Going live"** board: three tiles (Website ✓, Lobby TV ✓, Texts 147/214) that flip to green.
- stream → **live counters** (families, people, adults/kids, dietary notes, or $ raised) that tick up as
  effects land + the newest escalation pinned at top.
- recap → the recap stats large, plus "Open Households / Board Pulse / Website" shortcuts.

It reads `agent.items` (latest of each kind) and `masjid` — no extra engine state needed.

### 3.4 Banner component

`BannerSpec` → a reusable `<EventBanner spec variant size>` used in the package card, live work panel,
website hero (§6), and Lobby TV slide (§7).
- `emerald`: deep emerald background, subtle geometric pattern (CSS radial/linear gradients, no images),
  gold eyebrow, white title (display), emerald-tint subtitle, details row with calendar/clock/pin icons,
  footer pill row.
- `cream`: soft-cream background, emerald text, gold rule.
- `night`: deep-emerald-tv background, gold crescent glyph, white title.
Respect revisions live (subtitle/footer/variant change animate with a ring).

---

## 4. Admin OS tabs

Shell (`AdminShell.tsx`) ✅ exists: emerald sidebar, role card with Switch Role, 5 tabs (Finances shows a
lock for Bilal), "View Public Website", "In-House DB Synced" with the story clock.

Every non-Operations tab shows the **ActivityStrip** ✅ ("Operations AI · Updated 61 household profiles ·
Sat 9:03 AM · Open thread") when the agent touched that tab during the current chapter.

### 4.1 Docked agent panel (M2)

On every tab except Operations AI: a collapsible right drawer (≈360px) with a compact version of the
thread (last ~6 items, gates still clickable) and the composer + mic. Toggle in the tab header
(`ui.toggleAgentDock`). This lets the presenter run Wednesday from the Website & TV tab, Thursday from
Finances, etc. Same `runner` calls — no new logic.

### 4.2 Board Pulse — Stitch: `board-pulse-household-crm.html`

Header "Masjid Al-Noor · Board Pulse — November" + "Database Hosted In-House · Zero Manual Entry" +
"Preview 1-Page Board Briefing" (modal: generated summary of everything in state; masked for Bilal;
"Email to 7 Board Members" → toast).
- KPI 1 **Giving by Fund (Strict Separation)** stacked bar from `funds` (zakat / sadaqah / operations).
- KPI 2 **Auto Pledge Recovery** "$4,200 remaining · 19 of 24 gala pledges fulfilled via SMS".
- KPI 3 **Program Turnout vs RSVP** — before Sat: "Family Night: 63 families RSVP'd"; after Sat:
  "97% (61 of 63) · Zero catering waste".
- **New card: Friday Family Night** (exists from Mon): RSVPs, people, adults/kids, dietary notes, food
  estimate, sponsorship progress (Thu), final attendance (Sat).
- **Proactive Quiet Drift Alerts** from `driftSignals` (Sat shows "3 drifting families came back at Family
  Night" and the count drops 18 → 15) with "Preview & Send Personal Check-Ins" (modal with editable SMS,
  merge tags `[First Name]`, approve → toast "11 Personal Check-Ins Sent").
- **Living Household Profile — Siddiqui Family** with live feed from `households[siddiqui].feed`.

### 4.3 Households & Programs — Stitch: `admin-households-programs.html`

Search (name, parents, kids, tags) + segment pills (All 342 · Friday Regulars · Quran School Parents ·
Quiet Drift · Newcomers). Table from `masjid.households` (newcomers created on Sat appear with a "New"
pill). Selecting a row opens the drawer: initials avatar, parents/kids, tags, Lifetime Giving + 2026 Zakat
(masked "Restricted" for Bilal), **Respectful Communication Preferences** toggles (`prefs`, editable via
`ui.patchMasjid`; Malik's Events toggle flips OFF after his STOP on Mon), "Weekly cap: 2 max" with
`textsThisWeek`, and the **Auto-Enriched Activity Feed** (newest first, `animate-ring` on items added in
the last ~25s of story time). Program Attendance bars underneath.

### 4.4 Finances & Pledges — Stitch: `admin-finances-pledges-tax.html`

Bilal → full-page confidentiality gate with "Switch to Treasurer View" (sets role `fatima`).
Otherwise: KPI cards from `funds` (Zakat restricted, Sadaqah, Operations, fee retention 98.4%);
**Family Night Dinner campaign** card (Thu+) with thermometer, donors, "Sadaqah only" badge and a
**Fund rule log** row ("Zakat request for a community dinner redirected to Sadaqah · donor agreed");
Annual Gala pledges table with "Send Polite Follow-Up" modal; In-Person Giving Hardware Fleet; 2026 tax
statements banner with preview + "Send All 312" progress (port from v1, see `docs/reference/`).

### 4.5 Website & Lobby TV — Stitch: `admin-website-prayer-times-tv.html`

- **Salah & Iqamah schedule** table bound to `masjid.prayers` (editable inputs via `ui.patchMasjid`),
  `validateSchedule()` pill (green "Validated…" / red "Blocked…" and **Sync All Surfaces** disabled when
  blocked). After Wednesday, Maghrib/Isha rows highlight with "Updated by Operations AI · Wed 9:04 AM".
- **Live Lobby TV & Website preview**: mini TV using the same components as §7 (countdown, Family Night
  slide, thermometer) + status pills.
- **Emergency Janazah Screen Override** switch bound to `masjid.janazah.active` (off → `runner.endJanazah()`).
- **Incoming Public Bookings & Hall Calendar** from `masjid.bookings` with Approve; confidential bookings
  show "Confidential" and no names; b4 shows "Moved to Sun 6:45 PM by Operations AI" after Wednesday.

---

## 5. Phones — `components/PhoneDock.tsx` ✅ functional starter

Right-hand dock (toggle in the Demo bar), hidden on Sign-In and Lobby TV.
- **Family phone:** iMessage-like SMS thread for `ui.familyPhoneHousehold` (`masjid.threads`). The runner
  auto-switches it to whichever family just replied, so the audience sees each conversation happen.
  Header: Masjid Al-Noor + `(903) 555-0142`. Family bubbles right/emerald, masjid bubbles left/grey.
  Add a typing indicator (three dots) ~600ms before each masjid reply (cosmetic).
- **Admin phone (signed-in role):** lock-screen with big clock (story clock) and stacked notifications
  from `masjid.adminInbox` ("Operations AI · Siddiqui family RSVP'd · 5 people"). `needs-you` notifications
  get a red dot and tapping them scrolls the thread to the escalation card. `recap` notifications render as
  a longer text message from "Operations AI".
- M4: phone frames with notch, slight perspective shadow; respect `prefers-reduced-motion`.

---

## 6. Public website (`surfaces/web/`) 🔨 M3 — Stitch: `public-*.html`

Header (logo, Home · Prayer Times · Events · Bookings & Programs · Give, "Admin Portal" → Sign-In,
"Donate"). If `janazah.active`: dark banner under the header ("Inna lillahi wa inna ilayhi raji'un…").
- **Home:** before Monday's approval the hero is a generic welcome; once `events[family-night].onWebsite`
  the hero is the **EventBanner** (§3.4) with live "N families · M people RSVP'd", "Reserve via Text"
  (opens a phone-style RSVP modal that adds an RSVP via an effect) and, from Thursday, the **dinner
  sponsorship thermometer** + "Sponsor the Dinner" → Give page with the campaign preselected. Salah strip
  from `prayers` (next prayer highlighted). Events cards. Floating **24/7 Concierge** that answers from
  `prayers`, `events`, `campaigns`, `conciergeFacts` (port the keyword answerer from v1; Family Night and
  the new prayer times must be answerable after Mon/Wed).
- **Prayer Times:** today table + next-iqamah countdown (`nextIqamah()`), 7-day table.
- **Events:** Family Night featured (archived with "Auto-archived" after Sat), standing listings.
- **Bookings & Programs:** 2×2 services, date + slot chips with live `iqamahConflict()` (red "Conflict"
  slot blocks Confirm), confirm adds a pending booking to §4.5.
- **Give:** one-time/monthly, fund tiles (Zakat restricted, Sadaqah, Operations, Roof, + **Family Night
  dinner** while live), amounts, card vs ACH with `giftTotals()`, cover-fee switch, receipt state; gifts
  call `give()` so the thermometer and Finances move.

## 7. Lobby TV (`surfaces/tv/`) 🔨 M3 — Stitch: `lobby-tv-wall-display.html`

Dark emerald 16:9, large type. Top: emblem, "Synced with In-House Server", ticking clock. Center left:
**giant countdown** to next iqamah (`nextIqamah()` against a seconds clock — derive seconds from the story
clock + elapsed real seconds) + 6-column salah strip. Center right: **rotating slides** (7s each): Family
Night banner (TV variant) with live RSVP count, dinner thermometer (Thu), standing announcements.
`janazah.active` → dignified full-width Janazah panel. Bottom: QR + "Tap any exit NFC plaque or scan to
give". **Full Screen** button (requestFullscreen with fixed-overlay fallback) and, while full screen, a
faint floating control cluster (Pause, Skip, Exit).

## 8. Web ↔ TV split (`surfaces/split/`) 🔨 M4 — Stitch: `website-lobby-tv-split-view.html`

Browser-chrome frame with the website home (65%) beside the TV (35%), both live. The money shot during
Thursday's gift stream: the thermometer moves on both at once.

## 9. Roles & privacy

| | Imam Kareem (admin) | Sister Fatima (treasurer) | Brother Bilal (coordinator) |
|---|---|---|---|
| Lands on | Operations AI | Finances & Pledges | Households & Programs |
| Run workflows | all | all | all (Thu recap money masked) |
| Money (funds, gifts, Zakat, recap `financial` stats, `FeedItem.financial`) | ✓ | ✓ | "Restricted" |
| Finances tab | ✓ | ✓ | confidentiality gate |

## 10. Reset & jump semantics

- **Reset** → Monday 10:00 AM, initial seed, empty thread (UI location kept).
- **Jump to chapter X** → `stateBefore(X)` (earlier chapters folded with default answers), empty thread.
- **Typing a later chapter's prompt early** → earlier chapters are folded silently first.
- **Replaying a finished chapter** → only via the timeline (prevents double-applying effects).

## 11. Non-goals

Real auth, persistence, SMS, payments, LLM calls, microphone, i18n, mobile-first layouts (keep it usable
down to ~1024px; phones dock hides below xl). Don't add features outside the story — depth over breadth.
