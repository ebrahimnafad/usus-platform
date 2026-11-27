# 07: Character & Style Bible, Copyable `image_prompt`, and `3:4` WebP Card Art

**What to build:** Define a consistent **Character & Style Bible** for Spoken English card illustrations (warm flat-vector children's book style, recurring characters, cream background, `3:4` aspect ratio, strictly text-free). Add an exact `image_prompt` field to `TeachingCardFront` for all 12 cards of `L1-U1`, expose a one-click **Copy Prompt** control in `TeachingCardView`, and render `public/images/english/<card_id>.webp` automatically on card fronts (both screen and print) with inline SVG fallback when the `.webp` file is not yet present.

**Blocked by:** 02: Double-Sided Teaching Card View & Text-Free SVG Fronts

**Status:** ready-for-agent

- [ ] `TeachingCardFront` supports `image_prompt` and all 12 cards of `L1-U1` include a ready-to-copy, style-consistent `3:4` prompt
- [ ] `TeachingCardView` displays the `image_prompt` with a one-click copy button (kept off the physical printed card)
- [ ] Card front renderer loads `/images/english/<card_id>.webp` when available and falls back cleanly to the inline SVG scene
- [ ] Documentation records the `3:4` WebP target (~900×1200, ~60–120 KB) and storage convention under `public/images/english/`
