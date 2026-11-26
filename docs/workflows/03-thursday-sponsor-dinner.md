# 03 · Thursday — Sponsor the dinner

Script: `src/workflows/thuSponsorDinner.ts` · Story clock **Thu 11:00 AM** · ~1.5 min live.
Best shown on the **Web ↔ TV split** or **Finances** tab while the stream runs.

## Talk track

> "238 people means a real catering bill. Instead of a general appeal, he asks the agent to find the
> right donors — and it knows the fund rules your board cares about."

1. Mic/type: **"Ask our regular donors to sponsor Friday's dinner — we need about $1,200."**
2. Plan: cost estimate from the headcount, **fund rules (Sadaqah, never Zakat)**, donor selection with
   exclusions, and "$100 already given by the Qureshi family on Monday."
3. Package: thermometer card at $100 / $1,200 + the ask text. Approve.
4. Switch to **Web ↔ TV split** (or Finances). Gifts land — the thermometer moves on both screens.
5. The moment: Imran Khan says **"Use my Zakat for this"** → the agent explains politely and offers
   Sadaqah; he agrees. "That's your fund-separation policy, enforced by the agent, with the donor's consent."
6. 14 more donors → **goal met → second wave cancelled automatically**.
7. Recap: $1,340 of $1,200 · 19 donors · Sadaqah only · 1 Zakat request redirected. Sign in as Bilal later
   to show the amount is masked for him.

## Expected UI

| Step | Must happen |
|---|---|
| execute | `campaigns[family-night-dinner]` created (raised 100), appears on website hero + TV slides + Give page |
| stream | each gift: `funds.sadaqah` up, campaign raised up, household feed gift + receipt with incrementing numbers; fund-rule entry tagged "Fund rule" (gold) and an admin push "Fund rule applied…" |
| bulk | raised → $1,340, status `met`, thermometer shows "Fully sponsored" state |
| recap | `financial` stat masked for Bilal |

## What each screen shows afterwards

| Screen | Shows |
|---|---|
| Finances | Sadaqah KPI up by $1,240 vs Monday; Family Night Dinner campaign card with donors + Fund rule log row |
| Website / TV | Thermometer at 112% "Fully sponsored — JazakAllahu khayran" |
| Households | Hassan, Farooq, Khan, Siddiqui feeds: gift + receipt (Siddiqui's via NFC plaque) |
| Board Pulse | Family Night card shows sponsorship complete |

## Acceptance

- [ ] No Zakat amount ever increases during this chapter (assert in a test if you touch the script).
- [ ] The thermometer animation is visible on two surfaces at once in the split view.
