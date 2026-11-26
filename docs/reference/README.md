# Reference material

## `v1-canvas-app.dc.html`

The first, dashboard-style version of the demo, built as a single-file Claude Design canvas page
(a custom templating format — **don't copy its markup**). It's here for the **logic and copy worth
porting** into the React screens:

| Port this | Where it lives in v1 (`renderVals` / methods) | Goes to |
|---|---|---|
| Concierge keyword answerer (`concAnswer`) | prayer times, Jumu'ah, Quran School, bookings, giving, Janazah, parking, fallback | Website concierge (SPEC §6) — extend with Family Night + `conciergeFacts` |
| Bookings conflict check + slots (`svcs`, `bookingConflict`) | already ported as `iqamahConflict()` in `src/lib/time.ts` | Website · Bookings |
| Give page math (`giftCalc`) | already ported as `giftTotals()` in `src/lib/money.ts` | Website · Give |
| Pledge follow-up modal, tax statement preview + "Send All 312" progress | `openFollow`, `taxRows`, `taxStep` | Finances tab |
| Personal check-in modal with merge tags | `ciDefault`, `openCheckin` | Board Pulse |
| Household table, filters, drawer toggles | `hhRows`, `hhFilters`, `dr` | Households tab |
| Lobby TV countdown, rotating announcements, full-screen fallback | `tv`, `anns`, `toggleFull` | Lobby TV (`nextIqamah()` already ported) |
| Role privacy masking for Brother Bilal | `isBilal` branches | everywhere (SPEC §9) |

## `original-feature-prompt.md`

The original, very detailed feature prompt (written for Google AI Studio) describing every tab of the
non-agentic version. Use it for the **base content of each tab** (labels, KPIs, table columns). Where it
conflicts with `docs/SPEC.md` (e.g. the Iftar campaign as the featured event), **SPEC.md wins**.
