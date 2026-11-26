# MasjidOS · Agentic Demo — Masjid Al-Noor

Interactive, **fully simulated** demo of MasjidOS: an AI operations agent for mosques. Tell it what you
need in plain English; it plans, asks one smart question, drafts the work, waits for your approval,
then runs it across texts, the website and the lobby TV — and reports back.

The demo follows one storyline, **Friday Family Night**, across a week:
**Mon** launch it · **Wed** prayer times change · **Thu** sponsor the dinner · **Sat** the agent's own recap ·
plus an **Emergency Janazah** interrupt any time.

No backend, no real AI, no real texts — everything is scripted and deterministic so the live demo never surprises you.

## Run it

```bash
npm install
npm run dev     # → http://localhost:5173
npm test        # plays the whole week through the engine
```

Use the dark **Demo Controls** bar: switch surfaces, jump to any day on the timeline, Pause / Speed / Skip,
show the phones, Reset. The run-of-show is in [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

## Deploy (static site)

- **Vercel:** import the repo → framework "Vite" → build `npm run build`, output `dist`.
- **AWS Amplify Hosting:** connect the repo → build `npm run build`, artifacts `dist`.
- **Anywhere:** `npm run build` and upload `dist/` to any static host (S3 + CloudFront works).

## For Claude Code

Start with [`CLAUDE.md`](CLAUDE.md) — ground rules, architecture and the milestone plan (M1 → M5).
Then [`docs/SPEC.md`](docs/SPEC.md), the chapter docs in [`docs/workflows/`](docs/workflows), and the
approved designs in [`docs/stitch/`](docs/stitch).

## Stack

Vite · React 18 · TypeScript · Tailwind CSS 3 (tokens from the MasjidOS design system) · Zustand ·
Lucide icons · Vitest.
