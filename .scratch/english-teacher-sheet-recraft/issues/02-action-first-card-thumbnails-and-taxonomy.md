# 02: Action-First Card Hierarchy, 3:4 Thumbnails & Human-Readable Taxonomy Footer

**What to build:** Upgrade every card block on the **Teacher Sheet** (`دليل المعلمة`) to the action-first hierarchy: a `3:4` front-artwork thumbnail (with fallback chain), an elevated **TPR & Props** (`الحركة والوسائل`) strip with a 1-second prop badge (`prop_tag_ar`), a unified 2-column RTL pedagogy block (**كيف تُقدّمينها؟** right / **تجنّبي** left), and a compact RTL **Master Curriculum Taxonomy** footer (`يتطلب:` / `مرتبط بـ:` / `يُمهّد لـ:`) showing only human-readable labels and zero backend slugs.

**Blocked by:** 01 (RTL Warm-Paper Teacher Sheet Shell, Bidi Isolation & Dynamic Pagination)

**Status:** done

- [x] Card `teacher_sheet` schema supports an optional `prop_tag_ar` string, populated for all 12 Pilot Unit 1 cards and checked by `validateEnglishCatalog` (preserving 100% English-only **Teaching Card** fronts and backs).
- [x] Each card's Anchor Row renders a `3:4` thumbnail using the fallback chain: dedicated thumbnail WebP (`/images/english/thumbs/<card_id>.webp`) → full front card WebP (`/images/english/<card_id>.webp`) → inline SVG scene.
- [x] The **TPR & Props** (`الحركة والوسائل`) action strip is elevated directly beneath the Anchor Row and displays the card's `prop_tag_ar` badge.
- [x] Teaching notes and common mistakes are unified into a 2-column RTL block (**كيف تُقدّمينها؟** on the right, **تجنّبي** on the left).
- [x] The card footer renders non-empty **Master Curriculum Taxonomy** relations (`يتطلب:`, `مرتبط بـ:`, `يُمهّد لـ:`) in a compact wrapping RTL row using human-readable `label_en` values, with zero raw `str.*` or `voc.*` slugs.
- [x] Teacher Sheet and catalog validation tests verify thumbnail rendering, `prop_tag_ar`, RTL pedagogy columns, and slug-free taxonomy labels.
