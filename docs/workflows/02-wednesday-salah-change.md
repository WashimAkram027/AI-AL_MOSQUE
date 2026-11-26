# 02 · Wednesday — Prayer times change

Script: `src/workflows/wedSalahChange.ts` · Story clock **Wed 9:00 AM** · ~1.5 min live.
Best run from the **Website & Lobby TV** tab with the docked agent panel open (SPEC §4.1).

## Talk track

> "Winter times. Changing two numbers sounds easy — until the TV, the website, the event that starts
> 'after Maghrib' and the Imam's appointments all disagree. Watch what one sentence does."

1. (Optional, crowd-pleaser) Type **"Maghrib Iqamah moves to 5:20"** → red **Blocked** card: Iqamah can't
   be before Adhan (5:28). "It won't let anyone break the prayer board."
2. Mic/type: **"Starting this Friday, Maghrib Iqamah moves to 5:40 and Isha to 7:15."**
3. Plan: validation ✓, **"5 things affected"**, Family Night moves to 5:55, a **confidential counseling
   slot now overlaps Isha**.
4. Package = a **before → after diff**, the text to 63 RSVP'd families, and a private text offering two new
   slots. **Approve & Update Everything**.
5. Watch the schedule table rows flash, the TV countdown retarget, the banner time change.
6. Replies: acknowledgement, the counseling client picks "2" (Sunday) → booking moves, a parent asks about
   arriving late → answered.
7. Recap: 6 surfaces · 63 families · 1 rebooked · 0 conflicts. Click **Open Lobby TV**.

## Expected UI

| Step | Must happen |
|---|---|
| guard | `blocked` card; nothing changes in state |
| plan | 5 items; the dependency item shows a small list on expand (Family Night, TV, website, concierge, booking) |
| package | diff table (strike-through before, bold after), two SMS bubbles (one labeled "Private"), guardrails |
| execute | `prayers` Maghrib 5:40 / Isha 7:15; Family Night `startLabel` 5:55 and banner details updated; texts counter 0→63 |
| stream | counseling entry shows as "Counseling client (confidential)" — never a name |
| recap | stats as above; Admin phone recap text |

## What each screen shows afterwards

| Screen | Shows |
|---|---|
| Website & TV tab | Schedule table with Maghrib 5:40 / Isha 7:15 highlighted "Updated by Operations AI"; Validated pill; booking b4 "Moved to Sun 6:45 PM" |
| Lobby TV | Countdown targets 5:40; strip shows new Iqamah times; Family Night slide says 5:55 PM |
| Website | Salah strip + Prayer Times page + 7-day table use new times; banner shows 5:55 PM; concierge answers "Maghrib Iqamah is at 5:40 PM" |
| Family phone (Siddiqui) | the update text |

## Acceptance

- [ ] Guard blocks any typed Iqamah ≤ Adhan for Maghrib or Isha (with or without "PM").
- [ ] Jumping straight to Wed from Reset gives the same Family Night (63 / 238) as playing Monday.
- [ ] After approval, every surface uses the new times with no manual sync.
