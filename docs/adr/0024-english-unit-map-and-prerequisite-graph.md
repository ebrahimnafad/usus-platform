# Curriculum Unit Map, Prerequisite Graph Ordering, and Chunk-First Linking

Status: accepted

The Spoken English domain organizes `Teaching Card`s across three `Acquisition Level`s (`L1` Foundation with 8 units `L1-U1`–`L1-U8`, `L2` Guided Expression with 4 units `L2-U1`–`L2-U4`, and `L3` Spontaneous Conversation with 4 units `L3-U1`–`L3-U4`) in `src/curriculum/english-unit-map.json`, drawing from the 42-category `Master Curriculum Taxonomy` in `src/curriculum/english-taxonomy.json`.

We decided that:

1. **Strict unit-order prerequisites with chunk-first linking**: Every `prerequisite` of a unit's `taxonomy_refs` must be introduced in the same or an earlier unit in `CURRICULUM_UNIT_MAP`. Early oral formulaic chunks (`"It is a..."`, `"Give me..., please."`, `"Can I have...?"`) connect to their later analytical grammar nodes (`str.q.what_is_it`, `str.obj.me_you`, `str.mod.can_can_not`) via `linked_structures` rather than `prerequisites`, preserving natural oral-first sequencing without inverting the prerequisite DAG.
2. **Downward-only Spiral Review & card-to-map parity**: Later units may reuse items from earlier units or lower levels (`item.level <= unit.level`), never higher-level items. Every `authored` unit's map entry must cover 100% of the `taxonomy_refs` used across its cards.
3. **Just-in-time `L2`/`L3` taxonomy expansion**: `L1-U5`–`L1-U8` taxonomy concepts are added to `english-taxonomy.json` before authoring `L1-U5`–`L1-U8` sequentially (`4 vocabulary`, `3 action_concept`, `2 grammar_pattern`, `2 situation`, `1 conversation` per unit with WebP/thumbnail art and SVG fallbacks), while `L2`/`L3` stay lightweight in the map until their units are authored.

## Considered Options

- **Defer early chunk cards until analytical grammar is taught**: Keeps naive grammar prerequisites untouched, but forces unnatural classroom delays (e.g., withholding `"Give me..., please."` until object pronouns are contrasted).
- **Expand all `L2`/`L3` taxonomy items to full 12-card density upfront**: Front-loads taxonomy authoring for units not yet built, creating speculative nodes without concrete card dialogues to validate them.

## Consequences

- `validateEnglishCatalog()` in `src/curriculum/english-catalog.ts` enforces strict prerequisite ordering across `CURRICULUM_UNIT_MAP`, downward-only level alignment (`item.level <= unit.level`), and card-to-map `taxonomy_refs` coverage for `authored` units.
- Each planned unit (`L1-U5`–`L1-U8`, and later `L2`/`L3`) expands `english-taxonomy.json` first whenever new concepts are needed before authoring its 12-card deck.
