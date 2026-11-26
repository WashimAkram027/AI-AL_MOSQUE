# Approved Google Stitch screens

These are the client-facing designs. They use Tailwind (CDN) with **exactly the same token names as
`tailwind.config.js`**, so markup can be lifted straight into React (swap `class` → `className`,
Material Symbols → Lucide icons, static text → state).

| File | Build into | Spec |
|---|---|---|
| `admin-role-sign-in.html` | `surfaces/signin/SignIn.tsx` (done) | — |
| `admin-operations-ai.html` | `surfaces/admin/tabs/OperationsAI.tsx` (layout reference; the agent cards are new — SPEC §3) | §3 |
| `board-pulse-household-crm.html` | Board Pulse tab | §4.2 |
| `admin-households-programs.html` | Households & Programs tab | §4.3 |
| `admin-finances-pledges-tax.html` | Finances & Pledges tab | §4.4 |
| `admin-website-prayer-times-tv.html` | Website & Lobby TV tab | §4.5 |
| `public-home-concierge.html` | Website · Home + Concierge | §6 |
| `public-bookings-halls-programs.html` | Website · Bookings & Programs | §6 |
| `public-give-zakat-portal.html` | Website · Give | §6 |
| `lobby-tv-wall-display.html` | Lobby TV | §7 |
| `website-lobby-tv-split-view.html` | Web ↔ TV split | §8 |

Notes
- The Stitch screens show the old featured event (Community Ramadan Iftar). In this demo the featured
  event is **Friday Family Night**, created by Monday's workflow — bind to state, don't hard-code.
- `docs/design-system.md` mentions `components/*.html` sticker sheets; those weren't exported. Use the
  screens above and the primitives in `src/index.css` instead.
- Material Symbols in the exports → use the closest Lucide icon (`lucide-react`), and `MosqueIcon` for `mosque`.
