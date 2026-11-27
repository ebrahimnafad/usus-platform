# Spoken English Card Artwork (`public/images/english/`)

Place generated `3:4` portrait WebP card illustrations here named by exact `card_id`:

- Example: `public/images/english/L1-U1-01.webp`
- Target resolution: `~900×1200` px (`3:4`)
- Target file size: `~60–120 KB` (`.webp`)
- Rule: Strictly text-free (no letters, words, numbers, or speech bubbles).

Card fronts automatically load `/images/english/<card_id>.webp` on both screen and print when present, and fall back to the inline SVG scene when absent. See `docs/english-illustration-bible.md` for the full Character & Style Bible.
