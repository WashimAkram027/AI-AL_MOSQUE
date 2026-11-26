# MasjidOS · Agentic Demo (Masjid Al-Noor)

A **frontend-only, fully simulated** demo of MasjidOS for a first client: a mosque operations
product whose center of gravity is an **AI agent (Operations AI)**. The presenter types or
"speaks" one sentence, the agent plans, asks one smart question, drafts the work, waits for
human approval, executes across texts / website / Lobby TV, keeps handling replies on its own,
escalates judgment calls, and reports back — and every other screen visibly reacts.

**The pitch in one line:** *the product is the agent; the screens are where its work shows up.*

The demo is one storyline — **Friday Family Night** — told in four chapters across a week, plus
an interrupt you can fire any time:

| Timeline | Chapter | Showcases | Script |
|---|---|---|---|
| Mon | Launch Family Night (banner, invites, replies, recap) | Operations AI, Website & TV, Households | `src/workflows/monFamilyNight.ts` |
| Wed | Prayer times change (finds & fixes everything downstream) | Website & TV tab, bookings | `src/workflows/wedSalahChange.ts` |
| Thu | Sponsor the dinner (Zakat → Sadaqah fund rule) | Finances | `src/workflows/thuSponsorDinner.ts` |
| Sat | Morning-after recap (proactive, no prompt) | Board Pulse, Households | `src/workflows/satRecap.ts` |
| Any | Emergency Janazah alert (interrupt) | Website, Lobby TV | `src/workflows/janazah.ts` |

Talk tracks and per-beat UI expectations: `docs/workflows/*.md`. Full screen spec: `docs/SPEC.md`.
Run-of-show for the live demo: `docs/DEMO_SCRIPT.md`.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest — engine plays every chapter end to end
npm run typecheck
npm run build      # typecheck + production build to dist/
```

## Current state (what already works)

- **Engine — done and tested.** `src/engine/runner.ts` plays chapters on a pausable virtual clock
  with gates (ask / approve / escalation), Skip, Speed, timeline Jump, Reset, simulated mic, and
  free-text routing. `src/engine/fold.ts` replays chapters headlessly so timeline jumps are exact.
  `src/engine/engine.test.ts` drives the whole week. **Don't rewrite the engine; extend it.**
- **Workflow scripts — done.** Every line of copy, every timing, every state change lives in
  `src/workflows/*.ts` (typed against `src/engine/types.ts`). Change copy there, not in components.
- **Shared state + seed data — done.** `src/types.ts`, `src/data/seed.ts`, `src/store/store.ts`.
- **UI — starter only.** Demo Controls bar, Role Sign-In, Admin shell + sidebar, a *plain* but fully
  wired Operations AI thread (`tabs/OperationsAI.tsx`), a functional phone dock, toasts.
  Everything else renders `<Placeholder>` with the spec section and Stitch file to build from.

## Ground rules (non-negotiable)

1. **No backend, no network, no real AI.** Everything is scripted and deterministic. No fetch calls,
   no real SMS, no real microphone (the mic button is a simulation: `runner.listen()`).
2. **One shared world.** Every surface is a pure view of `useDemo((s) => s.masjid)`. Workflows change
   the world *only* through `Effect`s in `src/workflows/`. Components never invent numbers — if a
   screen shows a count, it reads it from state (so Mon/Wed/Thu/Sat ripple everywhere automatically).
3. **Human in the loop.** Anything outbound (texts, website, TV) happens only after an approval gate.
   Saturday's internal record updates are the only ungated execution.
4. **Design system is law.** Tokens in `tailwind.config.js` are copied verbatim from the Stitch exports,
   so classes in `docs/stitch/*.html` (e.g. `bg-light-primary text-label-md p-gutter-lg rounded-lg`)
   work as-is — lift markup from those files. Rules: `docs/design-system.md`. Plus Jakarta Sans for UI,
   JetBrains Mono for clocks/counters/metadata, `tabular-nums` on every number, 16px cards with 1px
   `light-outline` border + `shadow-card`, gold used sparingly (accents, active borders), Lucide icons
   (+ `MosqueIcon`), **no emoji in UI**, motion 120ms ease-out (state) / 220ms decelerate (enter),
   nothing pulses decoratively except sync dots and the mic wave.
5. **Role privacy.** Brother Bilal (Coordinator) never sees money: mask `FeedItem.financial` entries,
   recap stats with `financial: true`, fund totals, and lock the Finances tab (see SPEC §9).
6. **Demo-safe.** Every screen must survive Pause, 2×/4× speed, Skip, Reset and jumping to any chapter
   mid-flow. No dead ends: unknown input gets `FALLBACK` suggestions; gates are always clickable.
7. **Copy voice.** Warm and precise ("As-Salaamu Alaikum…", "Frequency cap verified"). Sentence case
   for copy, Title Case for buttons. All demo data is fictional; keep it that way.

## Architecture

```
src/
  types.ts                 domain + UI types (MasjidState is the one shared world)
  data/seed.ts             starting data + STORY week labels
  store/store.ts           zustand store: ui · story · agent · masjid · toasts · activity
  engine/
    types.ts               Chapter / Step / AgentItem contract  ← read this first
    runner.ts              plays chapters (presenter API documented at the top)
    fold.ts                headless replay for jumps + tests
  workflows/               the five scripts + fx.ts effect helpers + index.ts router
  lib/time.ts, money.ts    prayer-time math, schedule validation, iqamah conflicts, fees
  components/              DemoBar, PhoneDock, Toasts, MosqueIcon  (+ add shared UI here)
  surfaces/
    signin/                Role Sign-In (done)
    admin/                 AdminShell, ActivityStrip, tabs/OperationsAI (starter) + 4 tabs to build
    web/ tv/ split/        to build
docs/
  SPEC.md                  every screen, card and behavior
  workflows/01-05*.md      talk track + beat-by-beat UI + acceptance per chapter
  DEMO_SCRIPT.md           the 10-minute run-of-show
  design-system.md         the client-approved design system (verbatim)
  stitch/                  11 approved Google Stitch screens — visual source of truth
  reference/               v1 canvas app (logic to port) + the original feature prompt
```

## Build order (milestones)

Work in this order. After each milestone: `npm test && npm run typecheck`, then run the app and
click the relevant chapter through in a browser (1440×900 and 1920×1080), and screenshot it.

- **M1 — Operations AI, designed (the hero).** Replace the plain `ThreadItem` cards with the designed
  cards in SPEC §3.2 (plan checklist with source chips, ask chips, approval package with rendered
  banner + SMS phone bubble + destinations + guardrails, exec progress with counters, live reply
  stream, "Needs you" escalation, recap). Add the middle **Live Work panel** (SPEC §3.3) and polish
  the composer/mic. Acceptance: `docs/workflows/01-monday-family-night.md` passes end to end.
- **M2 — Admin tabs react.** Build Board Pulse, Households, Finances, Website & Lobby TV from the
  Stitch screens, reading live state, plus the docked agent panel (SPEC §4.1). Acceptance: after each
  chapter, the "What each screen shows" table in that chapter's doc is true.
- **M3 — Public website + Lobby TV.** Home (Family Night hero, salah strip, events, concierge),
  Prayer Times, Events, Bookings, Give; Lobby TV with live countdown, thermometer, rotating slides,
  Janazah override, full-screen mode with floating demo controls.
- **M4 — Split view + polish.** Web ↔ TV split, responsive pass, empty/edge states, a11y pass
  (real buttons, labels, 4.5:1 contrast), Bilal masking everywhere.
- **M5 — Ship.** README deploy steps verified (Vercel or AWS Amplify), `npm run build` clean.

## Conventions

- TypeScript strict; function components; no class components except the engine.
- Read state with narrow selectors: `useDemo((s) => s.masjid.events)`; call presenter actions on
  `runner.*`; simple UI changes via `ui.*` in `store.ts`.
- New copy for a chapter → its `src/workflows/*.ts` file. New effect → `src/workflows/fx.ts`.
- If you change a script, keep `engine.test.ts` green (it asserts the end-of-week numbers).
- Keep components small; shared primitives in `src/components/`. Prefer the `.card`, `.btn-*`,
  `.pill-*` classes in `src/index.css`.
