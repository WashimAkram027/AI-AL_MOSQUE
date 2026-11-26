# 04 · Saturday — The morning-after recap (proactive)

Script: `src/workflows/satRecap.ts` · Story clock **Sat 9:00 AM** · ~1 min live.

## Talk track

> "Family Night happened last night. Here's the part nobody has time for: following up.
> He doesn't have to ask — the agent reports back on its own."

1. Click **Sat** on the timeline. The Imam's phone buzzes: "Good morning, Imam Kareem. Your Family Night
   recap is ready." The thread starts by itself.
2. Plan: check-ins matched to RSVPs, new faces found, Quiet Drift checked, books closed.
3. Execute (no approval — internal records only, say so): 61 profiles updated, 4 newcomer profiles
   created, 3 drift flags cleared, event archived from website & TV, Board Pulse updated.
4. Recap: **240 attended · 97% RSVP accuracy · 4 new families · 3 drift families back · food 250 ordered,
   10 left · $90 surplus**.
5. Tap **Approve 4 welcome texts**, **Email board briefing**, **Make it monthly**.
6. Open **Board Pulse** (drift count 18 → 15, turnout 97%) and **Households** (filter Newcomers: the 4 new
   families with "First visit: Family Night").

## What each screen shows afterwards

| Screen | Shows |
|---|---|
| Board Pulse | Turnout KPI 97% (61 of 63); Family Night card "Done"; drift signal 15 with "3 drifting families came back at Family Night"; briefing includes Family Night |
| Households | Diallo, Hussein, Yilmaz, Rahimi as newcomers; Rahman no longer tagged Quiet Drift; attendees' feeds "Attended Friday Family Night" |
| Website / TV | Family Night and the dinner campaign auto-archived (Events page lists it under "Recently auto-archived") |
| Admin phone | recap text from Operations AI |

## Acceptance

- [ ] Jumping to Sat from Reset starts the recap automatically after ~0.7s.
- [ ] Typing "how did Family Night go?" also starts it (if not already done).
- [ ] Numbers are computed from state (change Monday's answers → Saturday's numbers follow).
