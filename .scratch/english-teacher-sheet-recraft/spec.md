# Spec: Teacher Sheet (دليل المعلمة) UX & Print Recraft

Status: done

## Problem Statement

Teachers using the printable A4 **Teacher Sheet** (`دليل المعلمة`) for Spoken English Units currently face four ergonomic friction points during pre-class prep and live 1-on-1 or small-group instruction:

1. **Developer IDs & Dead Links in Print**: Raw backend taxonomy slugs and `.mp3` file paths (`audio/L1-U1-01.mp3`) appear on the printed A4 sheet, creating visual clutter and dead links on paper.
2. **Bilingual Directionality Ping-Pong**: The Teacher Sheet is anchored Left-to-Right (`dir="ltr"`) even though all pedagogical instructions are in Arabic, forcing the teacher's eyes to jump between LTR English headers and RTL Arabic body text while causing bidirectional punctuation flips around inline English words and IPA.
3. **Disconnected Visual Referents**: There are no visual thumbnails of the physical **Teaching Card** artwork on the Teacher Sheet, forcing the teacher to cross-reference the physical deck during prop prep.
4. **Awkward Pagination & Dead Whitespace**: Rigid card blocks spill across 7 A4 pages—leaving a single orphan card on Page 7 with ~70% blank whitespace—and Page 1's 5-session pacing grid leaves an empty 6th slot unused.

## Solution

Recraft the **Teacher Sheet** (`دليل المعلمة`) into an RTL-anchored (`dir="rtl" lang="ar"`), warm-paper (`#FFFDF6`) A4 companion document that mirrors the visual world of the physical **Teaching Cards**:

- **Action-First Card Hierarchy**: Each card leads with an Anchor Row (3:4 card artwork thumbnail, card number/type badge, target English, American IPA, and a scannable audio QR code in print / interactive audio player on screen), followed by an elevated **TPR & Props** (`الحركة والوسائل`) action strip with a 1-second prop badge, a unified 2-column RTL pedagogy block (**كيف تُقدّمينها؟** on the right, **تجنّبي** on the left), and a compact human-readable curriculum footer (`يتطلب:` / `مرتبط بـ:` / `يُمهّد لـ:`).
- **Page-1 Unit Prop Box**: Fill the empty 6th slot beside Session 5 in Page 1's 5-session pacing grid with a **Unit Prop Box** (`صندوق وسائل الوحدة`)—a printable checkbox list of all physical realia needed for the Unit.
- **Balanced Dynamic Pagination**: Pack Page 1 with the Unit header, session pacing + **Unit Prop Box**, and first 2 cards, and subsequent A4 pages with up to 4 cards per page (4 balanced pages for a 12-card Unit, zero orphan pages).
- **Automatic Bidi Isolation & Lightweight Thumbnails**: Isolate inline English terms and `/IPA/` segments in React without polluting curriculum JSON with HTML, and load lightweight `3:4` thumbnails with graceful fallback to full card artwork and inline SVG scenes.

## User Stories

1. As a teacher prepping 5 minutes before class, I want a **Unit Prop Box** (`صندوق وسائل الوحدة`) checklist on Page 1 of the **Teacher Sheet**, so that I can gather every physical prop for the entire Unit in one glance.
2. As a teacher prepping props, I want a mini `3:4` visual thumbnail next to each card entry on the **Teacher Sheet**, so that I can immediately recognize which physical **Teaching Card** it corresponds to without flipping through the deck.
3. As a teacher scanning a card mid-lesson, I want the **TPR & Props** (`الحركة والوسائل`) strip and a short prop badge elevated directly beneath the card header, so that I can spot the required physical action and prop in under 2 seconds.
4. As an Arabic-speaking teacher reading pedagogical guidance, I want the entire **Teacher Sheet** anchored Right-to-Left (`dir="rtl" lang="ar"`) with **كيف تُقدّمينها؟** on the right and **تجنّبي** on the left, so that my eyes follow a natural Arabic reading flow without LTR/RTL ping-pong.
5. As a teacher reading Arabic sentences that contain English target words or `/IPA/` transcriptions, I want inline English and IPA segments isolated in LTR spans, so that parentheses, periods, and slashes never flip or wrap awkwardly.
6. As a teacher using a printed A4 **Teacher Sheet**, I want a scannable QR code on each card instead of a raw `.mp3` path, so that I can scan it with my phone to jump directly to and play that card's audio.
7. As a teacher using the **Teacher Sheet** in a browser, I want the interactive audio player preserved on screen while the scannable QR code appears in print, so that both digital and paper workflows work seamlessly.
8. As a teacher printing a 12-card Unit, I want the cards packed cleanly across 4 balanced A4 pages (2 cards on Page 1, 4 cards each on Pages 2–3, 2 cards on Page 4), so that I save paper and avoid a lone orphan card on a trailing page.
9. As a teacher preparing a future Unit with 10, 14, or 16 cards or longer notes, I want pagination calculated dynamically with `break-inside: avoid` and natural flow, so that no card is ever split across pages or clipped by `overflow: hidden`.
10. As a teacher reading curriculum links on a card, I want to see human-readable English labels (`يتطلب:`, `مرتبط بـ:`, `يُمهّد لـ:`) with zero backend taxonomy slugs (`str.sent.*`, `voc.*`), so that the footer is immediately understandable.
11. As a curriculum author, I want to keep curriculum JSON files in pure plain text without embedded HTML tags, so that content stays clean, editable, and easy to validate.
12. As a curriculum author, I want to generate optional `120×160` WebP thumbnails for fast loading and smaller print payloads while having the UI automatically fall back to full card WebPs or inline SVG scenes when thumbnails are absent.
13. As a curriculum validator, I want the catalog validator to verify that `unit_props` and per-card `prop_tag_ar` fields (when present) are valid and follow the Arabic Teacher Sheet / English-only Teaching Card boundary.

## Implementation Decisions

- **Single Shared Teacher Sheet Component**: Refactor the existing printable Teacher Sheet server component so both the interactive web route and the print HTML API endpoint render the same RTL-first (`dir="rtl" lang="ar"`), warm-paper (`#FFFDF6`) A4 layout. Keep the optional `renderCardAudio` prop for interactive screen playback while rendering scannable QR badges in print.
- **Scannable Audio QR Integration**: Pass `qrOrigin` into the printable Teacher Sheet component (matching the fold-and-cut deck renderer) and use the existing QR SVG path generator to render real scannable QR codes (~`48×48` px with quiet zone) pointing to the Unit's Teacher Sheet audio query/anchor (`?play=<card_id>#<card_id>`). Remove raw `audio/*.mp3` strings from the rendered UI.
- **Unit & Card Schema Extensions**:
  - Extend the Unit domain type with an optional curated `unit_props` array (`{ icon: string; label_ar: string; label_en: string }[]`) for the Page-1 **Unit Prop Box** (`صندوق وسائل الوحدة`) checklist.
  - Extend each card's `teacher_sheet` metadata with an optional short `prop_tag_ar` string for the 1-second Action Strip badge.
  - Keep `audio_ref` in the underlying data model for the audio player service, even though it is no longer printed as a raw path.
- **Thumbnail Resolution & Fallback Chain**: Resolve each card's `3:4` thumbnail through a deterministic fallback chain: dedicated thumbnail WebP (`/images/english/thumbs/<card_id>.webp`) → full front card WebP (`/images/english/<card_id>.webp`) → inline SVG scene fallback.
- **Dynamic Pagination & Overflow Safety**: Compute pages dynamically from `unit.cards`—Page 1 holds the Unit header, 5-session pacing + **Unit Prop Box** grid, and up to 2 cards; subsequent pages hold up to 4 cards each. Use `break-inside: avoid` on card containers and avoid rigid `max-height` + `overflow: hidden` rules that could clip longer Arabic notes in print.
- **Automatic Bidi Isolation Helper**: Implement a small React text-formatting helper that scans plain-text Arabic strings for inline Latin phrases and `/IPA/` spans and wraps them in `<span dir="ltr">` with `unicode-bidi: isolate`, keeping curriculum JSON free of HTML markup.
- **Domain Glossary**: `GLOSSARY.md` has been updated to codify `دليل المعلمة` as the canonical Arabic term for **Teacher Sheet** and to define **Unit Prop Box** (`صندوق وسائل الوحدة`).

## Testing Decisions

- **Testing Philosophy**: Test external rendered output, HTTP responses, and catalog validation behavior—never internal React state or helper internals.
- **Primary Test Seams**:
  1. **Printable HTML & Route Seam** (existing): Render the Teacher Sheet component, the Teacher Sheet Next.js page route, and the `/api/english-print-html` GET handler to verify RTL attributes (`dir="rtl" lang="ar"`), Page-1 **Unit Prop Box** rendering, dynamic page grouping (Page 1 with 2 cards, Pages 2+ with up to 4 cards), `3:4` card thumbnail rendering, human-readable **Master Curriculum Taxonomy** labels without raw slugs, scannable QR SVG generation without raw `.mp3` text, and bidi-isolated English/IPA runs.
  2. **Catalog Validation Seam** (existing): Exercise `validateEnglishCatalog` to ensure `unit_props` and `prop_tag_ar` are validated cleanly while preserving the 100% English-only rule on **Teaching Card** fronts and backs.
- **Prior Art**: Extend and update the existing Spoken English Teacher Sheet test suites (`english-ticket-03-teacher-sheet.test.ts` and `english-ticket-06-arabic-teacher-sheet.test.ts`), updating the legacy assertion that previously expected raw `audio_ref` strings in the rendered HTML.

## Out of Scope

- Generating or committing actual `public/images/english/thumbs/*.webp` raster files (the user will generate thumbnails externally per the updated `public/images/english/README.md` `sharp` instructions).
- Authoring new Spoken English Units beyond Pilot Unit 1 (`L1-U1`).

## Further Notes

- `TeachingCardBackFace` typography and spacing are tuned so all 12 cards fit their `105:148` A6 aspect box at 3-column desktop grid width without clipping (`overflow-hidden` removed), and `PrintableEnglishTeacherSheet` page density is verified in headless Edge and `computeSmartPageSlices` to fit cleanly within 4 physical A4 pages.
- `docs/adr/0022-english-fold-and-cut-arabic-teacher-sheet-and-raster-art.md` documents the RTL-first Teacher Sheet layout, `?play=` audio QR target, and dynamic `2 + 4×N` pagination.
