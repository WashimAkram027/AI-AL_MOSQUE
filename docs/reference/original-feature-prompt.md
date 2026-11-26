Build a complete, stateful, desktop/widescreen React + Tailwind web application called "MasjidOS Web & Admin OS" (demo organization: Masjid Al-Noor) with zero backend required (all live updates, role permissions, bookings, donations, and AI workflows synchronized through shared React state).

DESIGN SYSTEM (match strictly, using attached masjidos_design_system.md):
- Palette: Deep Emerald Green (#14362D) primary, Warm Heritage Gold (#B88746) accents, Soft Alabaster (#F7F9F8) background, Pure White (#FFFFFF) cards with 1px light sage borders (#D5E0DC), Deep Charcoal (#1D2926) text, Dark Display Emerald (#0E2720) with elevated cards (#15382E) for Lobby TV mode.
- Font: Plus Jakarta Sans (UI) and JetBrains Mono (timers, currency, metrics). Rounded 16px cards, crisp Lucide icons, subtle micro-animations.

TOP COLLAPSIBLE PRESENTER BAR (can be hidden/shown with a small corner pill "Demo Controls"):
- Surface Switcher: "1. Role Sign-In" | "2. Admin OS" | "3. Public Website (masjidalnoor.org)" | "4. Lobby TV (16:9)"
- Live Event Simulators (to demonstrate real-time mobile-to-web sync on camera or in a boardroom):
  - "+ Simulate $50 NFC Tap" → adds $50 to Iftar fundraiser + Zakat fund, increments receipt #4822, prepends entry to Siddiqui Household feed, shows live emerald toast.
  - "+ Simulate 4-Seat Text RSVP" → increments Iftar seats (+4: 2 adults, 2 kids), appends to live SMS RSVP feed & Siddiqui profile.
  - "Reset Demo" → restores initial state cleanly.

================================================================
ZONE A: ROLE SIGN-IN GATE (Default Landing Screen)
================================================================
Split-screen executive sign-in on Soft Alabaster:
- Left Emerald Brand Panel: "MasjidOS · 24/7 Digital Operations Manager", headline "Your Database. Your Masjid. Zero Dashboards to Learn.", and translucent hardware status card: "Masjid Office Node: Online · Hybrid Always-On Public Layer: Active · Zero Cloud Lock-In".
- Right Panel: "Select Demo Role to Enter Masjid Al-Noor OS" with 3 one-click persona cards (no password needed):
  1. "Imam Kareem · Admin & Operations" (Full AI command, events, Janazah broadcasts, website sync) → lands on Admin Tab 1 (Operations AI).
  2. "Sister Fatima · Board Treasurer" (Strict fund ledger, pledge recovery, January tax statements, confidential Zakat access) → lands on Admin Tab 4 (Finances & Pledges).
  3. "Brother Bilal · Volunteer & Program Coordinator" (Text RSVPs, volunteer mobilization, Quran school turnout — Zakat & financial files strictly hidden) → lands on Admin Tab 3 (Households & Programs).
- Bottom quick-links: "Open Public Website (masjidalnoor.org)" and "Launch Full-Screen Lobby TV".

================================================================
ZONE B: ADMIN OS SHELL (Persistent Left Emerald Sidebar)
================================================================
Left sidebar (#14362D) with Masjid Al-Noor logo, active role badge + quick "Switch Role" link, 5 tabs, and bottom pulsing green pill "In-House DB Synced":
1. Operations AI
2. Board Pulse
3. Households & Programs
4. Finances & Pledges (shows subtle lock icon when signed in as Brother Bilal)
5. Website & Lobby TV

--- ADMIN TAB 1: OPERATIONS AI COMMAND CENTER & ACTIVE CAMPAIGNS ---
- Left 60% (Conversational AI Workspace):
  - 4 clickable pre-planted prompt chips above the chat input (plus working free-text input):
    1) "Launch Ramadan Iftar" → sends: "Create a Ramadan Iftar fundraiser for next Friday, cap it at 150 seats, text last year's donors, and update the homepage."
       • Shows 1.2s animated thinking state ("Scanning household DB… verifying SMS frequency caps… staging web & TV banner…").
       • Renders Gold-Accented Approval Card: "Ready to Launch: Community Ramadan Iftar" (150 seats · Auto-waitlist ON · 142 past donors · Frequency cap verified · Goal $25,000).
       • Clicking "Edit Details" lets presenter inline-edit the seat cap, goal, or date.
       • Clicking "Approve & Launch" flips card to green "Launched & Synced", publishes the live Iftar hero banner on the Public Website & Lobby TV, and triggers an emerald toast.
    2) "Add Custom Fields (Adaptive Schema)" → sends: "Track dietary restrictions and childcare needs for Friday's Iftar."
       • AI replies with a crisp Adaptive Schema card: "+2 Custom Fields Added to Event & Household Schema (dietary_notes, childcare_count) · Zero Module Upgrade Needed · Auto-added to 2-Way Text RSVP."
    3) "Mobilize 6 Parking Volunteers" → animates wave-texting past volunteers until 6/6 confirm, updates the right-side Volunteer card, and shows "Stopped pinging remaining list automatically."
    4) "Emergency Janazah Alert" → opens the high-contrast red Emergency Janazah Broadcast confirmation modal ("Bypasses frequency caps · Pushes to SMS, Website Banner & Lobby TV Override") with "Approve & Broadcast" button that activates the Janazah override on both Website & Lobby TV.
- Right 40% (Live Agentic Execution Panel):
  - Card 1: "Live 2-Way Text RSVPs — Ramadan Iftar" showing reactive seat count (118 / 150 seats · 74 Adults, 44 Kids · Auto-Waitlist Armed) + live incoming SMS feed (Tariq Siddiqui, Nadia Hassan, Yusuf Al-Mansoor).
  - Card 2: "Automated Volunteer Mobilization — Friday Parking" showing "6 / 6 Confirmed · Stopped pinging remaining list" with 6 green name chips.
  - Card 3: Red-accented "Emergency Janazah Broadcast" quick trigger button (opens the Janazah modal).

--- ADMIN TAB 2: BOARD PULSE & DRIFT ALERTS (Inside Same Sidebar Shell) ---
- Header: "Masjid Al-Noor · Board Pulse — November" + badge "Database Hosted In-House · Zero Manual Entry" + button "Preview 1-Page Board Briefing" (opens clean modal summary of the monthly board report).
- Top 3 Reactive KPI Cards:
  1) "Giving by Fund (Strict Separation)": stacked bar for Zakat ($14,200), Sadaqah ($8,950), Operations ($11,400).
  2) "Auto Pledge Recovery": "$4,200 remaining · 19 of 24 gala pledges fulfilled via SMS".
  3) "Program Turnout vs. RSVP": "91% attendance accuracy · Zero catering waste".
- Left Card (Warm Gold Border — "Proactive Quiet Drift Alerts · 2 Signals"):
  - Signal 1: "11 families from last semester's Weekend Quran School haven't re-enrolled yet."
  - Signal 2: "18 donors from last Ramadan haven't contributed yet this year."
  - Button "Preview & Send Personal Check-Ins" opens the editable modal ("Review Personal Check-Ins · 11 Quran School Families", green badge "All 11 families cleared · Frequency cap verified", editable personalized SMS draft). Clicking "Approve & Send 11 Personal Texts" marks the signal resolved and shows emerald toast "11 Personal Check-Ins Sent".
- Right Panel: "Living Household Profile — Siddiqui Family" with smart tags and live auto-enriched activity feed.

--- ADMIN TAB 3: LIVING HOUSEHOLD DIRECTORY & PROGRAM TRACKING ---
- Top Search bar ("Search families, kids, skills...") + working filter pills ("All 342 Households", "Friday Regulars", "Quran School Parents", "Quiet Drift · 11", "Newcomers · 8").
- Left 55%:
  - Interactive Household Table (clicking any row loads that family in the right drawer): Siddiqui Family (4 members, Friday Regular / Parking Volunteer, 1/2 weekly texts), Khan Family (5 members, Quran School Parents, 0/2), Rahman Family (3 members, Ramadan Donor / Quiet Drift, 1/2), Al-Mansoor Family (3 members, Newcomer Welcome Sent, 1/2).
  - Below table: "Program Attendance vs. RSVP Reality" horizontal bars (Ramadan Iftar 91% turnout, Youth Basketball +20 new families, Saturday Tafsir +40% growth) with badge "Zero Catering Waste".
- Right 45% (Selected Household Drawer):
  - Family header, children enrolled, lifetime giving & 2026 Zakat (masked as "Restricted" if signed in as Brother Bilal!).
  - Working "Respectful Communication Preferences" toggles (Events, Janazah/Urgent, Ramadan Digest, Volunteering) + "Weekly Cap: 2 max" badge.
  - Real-time Auto-Enriched Activity Feed (updates live on simulated NFC taps or RSVPs).

--- ADMIN TAB 4: FINANCES, PLEDGE RECOVERY & JANUARY TAX CENTER ---
- ROLE PRIVACY LOCK: If signed in as "Brother Bilal (Coordinator)", render a clean executive confidentiality gate ("Confidential Financial & Zakat Records — Visible Only to Board Treasurer & Imam Kareem") with a 1-click "Switch to Treasurer View" button.
- Full View (Imam Kareem / Sister Fatima):
  - Top 4 reactive KPI cards: Zakat Fund Restricted ($14,200), Sadaqah ($8,950), Operations ($11,400), Processing Fees Saved via Donor Cover (98.4% Retained).
  - Middle Left ("Annual Gala Pledges — $4,200 Remaining · 19 of 24 Fulfilled via SMS"):
    - Interactive table for Farooq Household ($2,000), Malik Household ($1,200), Qureshi Household ($1,000).
    - Clicking "Send Polite Follow-Up" opens an editable warm SMS preview offering a 1-tap pay link or 4-month split; confirming updates the row status pill to "Follow-Up Sent ✓" with toast.
  - Middle Right ("In-Person Giving Hardware Fleet · Zero Monthly Rental"):
    - 6 Passive NFC Wall Plaques ($1,840 this week), 4 Committee Tap-to-Pay Phones ($920 at Jumu'ah), 1 Lobby Wall Terminal S700 (Online · $610 this week).
  - Bottom Gold-Bordered Card ("Zero-Headache Tax Season — 2026 Annual 501(c)(3) Donor Tax Statements Ready"):
    - "312 households verified · Separate Zakat & General fund totals · IRS-compliant PDFs ready."
    - Clicking "Preview & Send All Annual Statements" opens a clean sample 501(c)(3) Annual Tax Summary preview for the Siddiqui Family with a "Send All 312 Statements" button that runs a smooth progress bar to "312 Annual Statements Delivered ✓".

--- ADMIN TAB 5: WEBSITE, PRAYER TIMES & LOBBY TV SYNC ---
- Header badge: "Auto-Synced Across Web · Lobby TV #01 · 24/7 Concierge".
- Top Left Card ("Single Source of Truth — Salah & Iqamah Schedule · DST Auto-Check ON"):
  - Editable 6-row table (Fajr, Dhuhr, Asr, Maghrib, Isha, Jumu'ah) with Adhan & Iqamah inputs.
  - BUILT-IN SANITY CHECK (must work interactively!): Default Maghrib is Adhan 5:28 PM / Iqamah 5:33 PM with green badge "Validated: Iqamah is 5 min after Adhan · Prevents Broken Timings". If the user edits Maghrib Iqamah to an earlier time (e.g., 5:25 PM), immediately turn the pill RED ("Blocked: Iqamah cannot precede Adhan — fixes broken prayer boards") and disable "Sync All Surfaces". When valid, clicking "Sync All Surfaces" pushes any updated times directly to the Public Website & Lobby TV with a toast.
- Top Right Card ("Live Lobby TV & Website Preview"):
  - Live mini dark-emerald Lobby TV preview reflecting current fundraising totals + status pills ("Public Website: Live · Zero Stale Flyers", "Auto-Expiring Events: 3 Active", "Lobby TV #01: Online").
  - Working red-accented "Emergency Janazah Screen Override" toggle that immediately switches the Lobby TV and Public Website into Janazah Alert mode.
- Bottom Full-Width Card ("Incoming Public Bookings & Hall Calendar — Conflict-Free"):
  - Displays pending bookings (Nikah Ceremony Sat Dec 12 $250 Deposit Paid, Main Community Hall Sun Dec 20 $450 Deposit Held, Private Imam Counseling Confirmed) PLUS any new booking submitted by the user on the Public Website! Clicking "Approve" updates the row to "Confirmed & Synced ✓".

================================================================
ZONE C: PUBLIC SELF-MAINTAINING WEBSITE (masjidalnoor.org)
================================================================
Clean minimalist navbar: Masjid Al-Noor logo, working sub-page tabs ("Home", "Bookings & Programs", "Give"), subtle "Admin Portal" button, and primary emerald "Donate" button.
- If Emergency Janazah Override is ON, display a respectful dark-bordered Janazah Announcement Banner right below the navbar.

1. PUBLIC HOME:
   - Live Hero Card (syncs with Admin Iftar state): "Community Ramadan Iftar — Next Friday at 7:00 PM", live seat pill ("118 / 150 Seats Reserved"), live fundraising bar ("$18,450 raised of $25,000 goal · 74%"), "Reserve via Text" (opens clean interactive SMS RSVP modal that increments seats live) + "Give Now" (navigates to Give tab).
   - Validated Daily Salah & Iqamah strip synced from Admin Tab 5 with green badge "Auto-Synced & Validated · Zero Stale Flyers".
   - 3 Auto-Expiring Upcoming Events cards (Youth Basketball Night, Saturday Morning Tafsir, Weekend Quran School).
   - Working floating "24/7 Masjid Concierge" chat widget bottom-right (expand/collapse) with 3 clickable questions ("Is there Taraweeh babysitting tonight?", "When is Jumu'ah khutbah?", "How do I register for Quran School?") + free text answering accurately from live masjid data.

2. PUBLIC BOOKINGS, HALLS & PROGRAMS:
   - Working category filter pills ("All Services", "Hall Rentals", "Nikah & Ceremonies", "Imam Counseling", "Weekend School").
   - 2x2 structured booking grid (Main Community Hall 150 cap / $450 deposit; Nikah Ceremony 120 min / Imam Required / $250; Private Imam Counseling 45 min / Free; Weekend Quran School $45/mo).
   - Right interactive booking summary card: pick a service & date, click "Confirm & Pay Deposit" → shows confirmation state AND adds the booking directly into Admin Tab 5's "Incoming Public Bookings" approval queue!

3. PUBLIC ONLINE GIVING & ZAKAT PORTAL:
   - Left Giving Card: One-Time / Monthly toggle; strict Fund selector (Zakat Restricted, Sadaqah, Masjid Operations, Roof & Building); interactive Amount pills ($50, $100, $250, $500, Custom); Payment Method tabs ("Card / Apple Pay · 2.2% Nonprofit Rate" vs. "Bank Transfer / ACH · Capped at $5 — Best for Large Zakat"); reactive "Cover processing fee so Masjid Al-Noor keeps 100%" toggle (dynamically calculates 2.2%+$0.30 for card or min(0.8%, $5.00) for ACH).
   - Clicking "Complete Tax-Deductible Gift" updates the live Iftar/Fund totals across the entire app, prepends a receipt to the Household feed, and displays an instant 501(c)(3) receipt confirmation!
   - Right Column: Live Fund Transparency progress card + working "Donor Tax Portal" card (entering any phone number triggers "1-tap annual tax summary link texted ✓").

================================================================
ZONE D: FULL-SCREEN 16:9 LOBBY TV WALL DISPLAY
================================================================
- Full-bleed dark emerald (#0E2720) high-contrast display with a "Full Screen" toggle button.
- Top bar: Masjid Al-Noor emblem, live ticking clock, "Synced with In-House Server" status dot.
- If Emergency Janazah Override is ON, display a dignified, high-contrast full-width Janazah Prayer Alert panel at center.
- Default Center Left: Giant tabular live countdown ("MAGHRIB IQAMAH IN 14:00" ticking down every second) + full 6-column Salah & Iqamah strip synced from Admin Tab 5.
- Default Center Right: Large animated fundraising thermometer ("Community Ramadan Iftar — $18,450 / $25,000 · 74%"), live seat counter ("118 / 150 Seats Reserved"), and rotating announcement card ("Weekend Quran School Registration Open").
- Bottom strip: Clean high-contrast QR code block + warm gold text "Tap any exit NFC wall plaque or scan to give in 2 seconds · Instant 501(c)(3) tax receipt".