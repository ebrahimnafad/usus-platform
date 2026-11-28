# Spoken English Card Artwork (`public/images/english/`)

Place generated `3:4` portrait WebP card illustrations here named by exact `card_id`:

- Example: `public/images/english/L1-U1-01.webp`
- Target resolution: `~900×1200` px (`3:4`)
- Target file size: `~60–120 KB` (`.webp`)
- Rule: Strictly text-free (no letters, words, numbers, or speech bubbles).

Card fronts automatically load `/images/english/<card_id>.webp` on both screen and print when present, and fall back to the inline SVG scene when absent. See `docs/english-illustration-bible.md` for the full Character & Style Bible.

## Teacher Sheet (`دليل المعلمة`) 3:4 Thumbnails (`public/images/english/thumbs/`)

Each card entry on the printable A4 **Teacher Sheet** (`دليل المعلمة`) displays a lightweight `3:4` thumbnail beside the card identity header:

- **Output location**: `public/images/english/thumbs/<card_id>.webp` (e.g. `public/images/english/thumbs/L1-U1-01.webp`)
- **Dimensions**: `120×160` px (`3:4` vertical portrait aspect ratio, WebP quality `80`)
- **Generator (`sharp`)**:
  ```bash
  node scripts/generate-english-thumbs.mjs
  ```
  `scripts/generate-english-thumbs.mjs` uses `sharp` (`resize(120, 160, { fit: "cover", position: "centre" }).webp({ quality: 80, effort: 6 })`) to batch-generate `120×160` WebP thumbnails from every `.webp` card illustration in `public/images/english/` (or optional `[source-dir] [out-dir]` arguments).

### Thumbnail Rendering Fallback Chain

`getEnglishCardThumbPath` (`src/lib/english-card-art.ts`) and `CardThumbnail` (`src/components/english/PrintableEnglishTeacherSheet.tsx`) resolve each card's thumbnail in deterministic order:

1. **Dedicated thumbnail WebP** (`/images/english/thumbs/<card_id>.webp`) — used when `public/images/english/thumbs/<card_id>.webp` exists on disk.
2. **Full-size card front WebP** (`/images/english/<card_id>.webp`) — used when no file exists in `thumbs/` for that `card_id` but `public/images/english/<card_id>.webp` exists on disk.
3. **Inline SVG scene** (`TeachingCardIllustration`) — rendered when neither raster WebP file exists on disk (`getEnglishCardThumbPath` returns `null`).
