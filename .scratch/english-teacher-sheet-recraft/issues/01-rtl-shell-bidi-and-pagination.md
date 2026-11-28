# 01: RTL Warm-Paper Teacher Sheet Shell, Bidi Isolation & Dynamic Pagination

**What to build:** Switch the **Teacher Sheet** (`دليل المعلمة`) end-to-end—SSR rendering, the Teacher Sheet web route, the print HTML endpoint, and the Teacher Sheet test suite—to an RTL-first (`dir="rtl" lang="ar"`) warm-paper (`#FFFDF6`) A4 layout with automatic bidi isolation for inline English and `/IPA/` runs and dynamic pagination (Page 1 holds the Unit header, session pacing + Unit Prop Box, and up to 2 cards; subsequent pages hold up to 4 cards each with `break-inside: avoid` and no `overflow: hidden` text clipping).

**Blocked by:** None (can start immediately)

**Status:** done

- [x] The **Teacher Sheet** root container renders with `dir="rtl"` and `lang="ar"` on a warm-paper (`#FFFDF6`) A4 canvas with deep charcoal ink (`#24292F`) and muted earthy accents.
- [x] Inline English words, phrases, and `/IPA/` transcriptions inside Arabic strings are automatically isolated in `dir="ltr"` spans with `unicode-bidi: isolate` by a React rendering helper, while curriculum JSON remains pure plain text.
- [x] Pagination is computed dynamically from `unit.cards`: Page 1 renders the Unit header, 5-session pacing grid, and up to 2 cards; subsequent A4 pages render up to 4 cards each with running headers/footers and `break-inside: avoid` (no `max-height` + `overflow: hidden` clipping).
- [x] For the 12-card Pilot Unit 1, both screen and print HTML produce exactly 4 balanced pages (Cards `01–02`, `03–06`, `07–10`, `11–12`) with zero orphan trailing cards.
- [x] Existing Teacher Sheet tests pass for the new RTL structure, bidi isolation, and 4-page pagination.
