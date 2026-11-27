# 05: 2-up A6 Fold-and-Cut Print Layout & Card-Type Desk Ergonomics

**What to build:** Add a single-sided **2-up A6 Fold-and-Cut** A4 print layout (2 cards per A4 portrait sheet: front on the left, back on the right, with a 4–5mm safe fold/cut gutter, vertical fold `⋮` guide, and horizontal cut `✂` guide) as the default print option in the English print modal and `/api/english-print-html`, while keeping `4-up A6 Duplex` as a secondary option. Add a subtle color-coded `card_type` accent strip/badge on every `Teaching Card` back for instant desk sorting.

**Blocked by:** 04: 4-up A6 Duplex Print Layout & Live QR Wiring

**Status:** done

- [x] `2-up A6 Fold-and-Cut` renders 2 A6 cards per A4 page (front left, back right) with safe fold/cut gutters and fold/cut marks
- [x] Print modal and `/api/english-print-html` default to `cards-2up-fold` and retain `cards-4up-a6` (duplex) as a selectable option
- [x] Card backs display a consistent color-coded `card_type` strip/badge across all 5 card types
- [x] Unit/integration tests verify 2-up page pairing, fold/cut layout, and server-safe rendering
