# 03: Page-1 Unit Prop Box

**What to build:** Add a curated **Unit Prop Box** (`صندوق وسائل الوحدة`) checklist to Page 1's 6th pacing grid slot—backed by a `unit_props` schema field on each Unit.

**Blocked by:** 01 (RTL Warm-Paper Teacher Sheet Shell, Bidi Isolation & Dynamic Pagination)

**Status:** done

- [x] The Unit domain schema supports an optional `unit_props` array (`{ icon: string; label_ar: string; label_en: string }[]`), populated with the 6 consolidated physical props for Pilot Unit 1 and validated by `validateEnglishCatalog`.
- [x] Page 1 of the **Teacher Sheet** renders the **Unit Prop Box** (`صندوق وسائل الوحدة`) with printable checkboxes in the 6th slot of the 5-session pacing grid.
- [x] Teacher Sheet and catalog validation tests verify **Unit Prop Box** rendering and `unit_props` validation.
