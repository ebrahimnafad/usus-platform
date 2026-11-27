# Spoken English Card Illustration — Character & Style Bible

This guide defines the visual, stylistic, and technical contract for **Spoken English Acquisition** (`Teaching Card`) front illustrations.

## 1. Visual Style Bible

- **Art style:** Warm flat-vector children's book illustration with soft rounded shapes, gentle matte textures, clean silhouettes, and expressive friendly faces. Avoid harsh black outlines, photorealism, or cluttered backgrounds.
- **Background:** Soft warm cream (`#FFFDF6`), keeping generous breathing room around the edges so nothing clips near A6 trim margins or the bottom-right corner card ID badge.
- **Color palette:** Warm coral/apple red, sky blue, leaf green, sunny amber, and soft terracotta/wood tones.
- **Strictly text-free:** Zero letters, zero words, zero numbers, zero speech bubbles, zero readable text on open books/signs, and zero watermarks.

## 2. Recurring Characters

Use these consistent characters across units so children recognize familiar companions:

- **Zayd:** 4-year-old boy with warm olive skin, short curly dark-brown hair, bright amber-yellow t-shirt, and denim shorts.
- **Lina:** 4-year-old girl with warm olive skin, two dark-brown puffs with coral hair ties, and a sky-blue tunic dress.

## 3. Aspect Ratio, WebP Target & Storage Convention

- **Aspect ratio:** `3:4` vertical portrait
- **Target dimensions:** `~900×1200` px
- **Format & size budget:** `.webp`, `~60–120 KB` per card
- **Storage path:** `public/images/english/<card_id>.webp` (for example, `public/images/english/L1-U1-01.webp`)

## 4. Runtime & Print Behavior

- Each card's `front.image_prompt` in `src/curriculum/english-pilot-unit-1.json` is ready to copy directly from `TeachingCardView` via the **Copy Prompt** button (kept off physical printed cards).
- When `public/images/english/<card_id>.webp` exists on disk, `TeachingCardFrontFace` automatically renders `/images/english/<card_id>.webp` on both screen (`/english`) and print (`/api/english-print-html` 2-up fold-and-cut and 4-up A6 duplex).
- When the `.webp` file is not yet present, `TeachingCardFrontFace` falls back cleanly to the inline flat-vector SVG scene in `TeachingCardIllustrations.tsx`.
