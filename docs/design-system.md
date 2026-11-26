---
name: "MasjidOS Design System"
description: "Executive-grade, calm fintech-inspired UI system for MasjidOS, pairing Deep Emerald Green and Warm Heritage Gold on Soft Alabaster surfaces."
---

# MasjidOS Design System

## Overview

MasjidOS brings calm, executive-grade fintech clarity (inspired by Stripe and Linear) to modern mosque operations. Built for Masjid Al-Noor, the interface balances institutional trust with warmth: generous whitespace, crisp 1px sage-bordered cards on a Soft Alabaster canvas, and a disciplined palette of Deep Emerald Green and Warm Heritage Gold. Zero dated clipart or visual clutter—every surface prioritizes legibility, human-in-the-loop confidence, and effortless mobile execution.

## Colors

The palette anchors on **Deep Emerald Green (`#14362D`)** for primary actions, outbound user messages, and verified brand headers, accented sparingly with **Warm Heritage Gold (`#B88746`)** for approval card highlights, active selection borders, and heritage touches. Surfaces sit on **Soft Alabaster (`#F7F9F8`)** with **Pure White (`#FFFFFF`)** cards framed by **1px Light Sage (`#D5E0DC`)** borders and **Deep Charcoal (`#1D2926`)** typography.

```yaml
colors:
  deep-emerald-green: "#14362D"
  deep-emerald-tv: "#0E2720"
  deep-emerald-tv-surface: "#15382E"
  warm-heritage-gold: "#B88746"
  soft-alabaster: "#F7F9F8"
  pure-white: "#FFFFFF"
  light-sage: "#D5E0DC"
  deep-charcoal: "#1D2926"
  soft-cream: "#FBF7F0"
  emerald-tint: "#EBF5F0"
  emerald-soft: "#2C4D43"
  gold-tint: "#F7EFE4"
  gold-dark: "#7F5619"
  apple-black: "#000000"
  success: "#166534"
  on-success: "#FFFFFF"
  light:
    primary: "#14362D"
    on-primary: "#FFFFFF"
    primary-container: "#EBF5F0"
    on-primary-container: "#14362D"
    secondary: "#B88746"
    on-secondary: "#121E1B"
    secondary-container: "#FBF7F0"
    on-secondary-container: "#643F01"
    surface: "#F7F9F8"
    on-surface: "#1D2926"
    surface-card: "#FFFFFF"
    on-surface-card: "#1D2926"
    surface-muted: "#EEF2F0"
    on-surface-muted: "#3D4946"
    on-surface-variant: "#54615D"
    outline: "#D5E0DC"
    outline-subtle: "#E6ECEA"
```

## Typography

**Plus Jakarta Sans** provides a clean, geometric sans-serif voice across all headlines, body copy, and interactive labels, with **JetBrains Mono** reserved for live sync counters and tabular metadata. Numbers, currency amounts, and seat counts use `tabular-nums` for crisp alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile screens use a **Fluid Single-Column Grid** (`390px` viewport) with `16px` horizontal page margins and a strict `4px`/`8px` spacing rhythm. Cards use `16px` (`gutter-md`) internal padding and `12px`–`16px` vertical gaps between stacked elements.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  page-margin: 16px
```

## Elevation & Depth

Depth is conveyed through **crisp 1px Light Sage (`#D5E0DC`) borders** paired with **subtle, diffused ambient shadows** (`0 2px 10px -2px rgba(20, 54, 45, 0.06)`). Pure White cards lift gently off the Soft Alabaster (`#F7F9F8`) canvas without heavy drop shadows or harsh outlines.

## Shapes

Cards and primary containers use a consistent **16px (`lg`)** corner radius. Buttons and segmented controls use **12px (`md`)** or **full pill (`9999px`)** radii for status badges and chat bubbles, creating a refined, approachable iOS-native feel.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, immediate, and restrained. Taps and toggle transitions complete within `120ms` using `ease-out`, while cards and confirmation sheets enter smoothly over `220ms` with a decelerating curve. Nothing loops or pulses decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, trustworthy, and concise—combining community hospitality ("As-Salaamu Alaikum Brother Tariq") with operational precision ("Frequency cap verified", "In-House DB Synced").
- **Capitalisation:** Sentence case for conversational copy and descriptions; Title Case for action buttons ("Approve & Launch", "Edit Details", "Pay with Apple Pay") and entity titles.
- **Numbers & currency:** Tabular numerals (`tabular-nums`) for all seat counts (`118 / 150`), times (`7:00 PM`), and dollar amounts (`$50`, `$1.40`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
