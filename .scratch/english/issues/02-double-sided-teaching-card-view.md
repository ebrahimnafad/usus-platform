# 02: Double-Sided Teaching Card View & Text-Free SVG Fronts

**What to build:** Add an interactive double-sided A6 `Teaching Card` preview for Pilot Unit 1 so a teacher can inspect both sides of any of the 12 cards. The front renders a clean flat-vector SVG illustration with zero words or speech bubbles (only the corner card ID), and the back renders 100% English prompts (`Target Vocabulary`, `Main Dialogue`, `Explore & Discover`, `Personal Connection`, `Language Expansion`), the compact 3-tier response cue, and a QR slot.

**Blocked by:** 01: Spoken English Curriculum Catalog & /english Level Hub

**Status:** done

- [x] Every card in Pilot Unit 1 has a clean flat-vector SVG front illustration matching its `illustration_brief` with zero text or speech bubbles and only the corner card ID
- [x] Card back displays 100% English content (`Target Vocabulary`, `Main Dialogue`, `Explore & Discover`, `Personal Connection`, `Language Expansion`), 3-tier response cues, and a QR slot with zero Arabic text
- [x] Teachers can toggle or view Front and Back for all 12 Pilot Unit 1 cards inside the `/english` unit view
- [x] Component tests verify text-free fronts and complete 100% English backs across all 12 cards
