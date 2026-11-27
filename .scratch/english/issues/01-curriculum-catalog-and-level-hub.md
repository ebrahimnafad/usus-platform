# 01: Spoken English Curriculum Catalog & /english Level Hub

**What to build:** Replace the `/english` placeholder with a working Acquisition Level and Unit browser backed by a validated Master Curriculum Taxonomy and Pilot Unit 1 ("Me & My World", 12 Teaching Cards). A teacher can open `/english`, view the three Acquisition Levels (`Foundation`, `Guided Expression`, `Spontaneous Conversation`), open Pilot Unit 1, and browse its 12 Teaching Cards with their card types (`Vocabulary Card`, `Action & Concept Card`, `Situation Card`, `Grammar Pattern Card`, `Conversation Card`) and taxonomy links.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Master Curriculum Taxonomy loader exposes all three libraries (`Vocabulary`, `Language Structure`, `Communication`), 42 canonical categories, and three Acquisition Levels (`L1`, `L2`, `L3`)
- [x] Automated catalog validation verifies zero dangling references across `prerequisites`, `linked_structures`, `expands_to`, and `taxonomy_refs`, and enforces `text_free: true` on every card front
- [x] `/english` renders the three Acquisition Levels and Pilot Unit 1 ("Me & My World") with its 12 Teaching Cards and card-type badges
- [x] Catalog integrity and `/english` route rendering tests pass under `npm run test:fast`
