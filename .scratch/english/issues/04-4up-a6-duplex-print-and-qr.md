# 04: 4-up A6 Duplex Print Layout & Live QR Wiring

**What to build:** Wire each `Teaching Card`'s back QR code to its live `#<card-id>` anchor on the unit's A4 `Teacher Sheet`, and add the 4-up A6 duplex print layout (3 front A4 pages + 3 mirrored back A4 pages for the 12 cards of Pilot Unit 1) inside the shared print/PDF modal so teachers can print, cut, and scan cards end-to-end.

**Blocked by:** 02: Double-Sided Teaching Card View & Text-Free SVG Fronts, 03: A4 Teacher Sheet Route with Card Anchors & Print/PDF

**Status:** done

- [x] Every `Teaching Card` back renders a live QR code encoding the URL to its `#<card-id>` anchor on the unit's A4 `Teacher Sheet`
- [x] 4-up A6 duplex print layout renders 4 A6 cards (`105mm × 148mm`) per A4 sheet with mirrored back-page column ordering so fronts and backs align when printed double-sided
- [x] Teachers can launch and print/export the 4-up A6 deck from Pilot Unit 1 using the shared print/PDF modal
- [x] Integration tests verify 4-up A6 duplex card-to-back pairing and QR URL resolution to the Teacher Sheet anchors
