# 05 · Interrupt — Emergency Janazah alert

Script: `src/workflows/janazah.ts` · any time, alongside any chapter.

## Talk track

> "Some messages can't wait for the weekly cap. One sentence, one approval, and the whole community
> knows — respectfully."

1. Chip **Emergency Janazah alert**, or type "send a janazah alert".
2. Plan (urgent, bypasses caps, respects urgent opt-outs) → red **Emergency Janazah Broadcast** package
   (urgent text preview, destinations) → **Approve & Broadcast**.
3. Lobby TV switches to the Janazah panel; website shows the dark announcement banner; 333 texts.
4. End it from **Website & Lobby TV → Emergency Janazah Screen Override** (or the TV's floating controls).

## Rules

- Runs concurrently with a story chapter (separate run in the runner); it must not block or reset the story.
- Package `tone: 'danger'` → red header, red primary button.
- Tone: dignified; no celebratory animation; no gold confetti-like effects.

## Acceptance

- [ ] Can fire mid-stream on Monday; Monday continues and completes normally.
- [ ] `masjid.janazah.active` drives the website banner and TV override; turning it off restores both.
