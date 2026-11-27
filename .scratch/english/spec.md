Status: ready-for-agent

# Spoken English Acquisition Domain (`/english`)

## Problem Statement

Teachers working with pre-literacy Arabic-speaking children (ages 3–6) lack a structured, oral-first Spoken English curriculum that builds natural comprehension and spontaneous American English speech before reading or writing. Existing vocabulary flashcards encourage rote translation and word memorization, while cramming teacher instructions and phonetic guides onto small physical cards clutters live interaction and invites Arabic interference.

## Solution

Introduce the Spoken English Acquisition domain inside the Usus platform at `/english`, replacing the current placeholder with a complete curriculum browser, printable A6 double-sided Teaching Cards (4-up on A4 sheets), and QR-linked A4 Teacher Sheets. Each Teaching Card is 100% English on the back with a text-free illustration on the front, while its QR code links directly to the corresponding card anchor on the unit's A4 Teacher Sheet containing American English IPA pronunciation, audio references, TPR guidance, and pedagogical notes. The curriculum is backed by a validated Master Curriculum Taxonomy graph across three Acquisition Levels and five card types, starting with Pilot Unit 1 ("Me & My World").

## User Stories

1. As a teacher, I want to browse the Spoken English curriculum by Acquisition Level (`Foundation`, `Guided Expression`, `Spontaneous Conversation`), so that I can select the right starting tier for a 3–6 year old child.
2. As a teacher, I want to view the ordered Units within an Acquisition Level, so that I follow a natural progression from comprehensible input to spontaneous speech.
3. As a teacher, I want to inspect all 12 Teaching Cards of Pilot Unit 1 ("Me & My World") in sequence, so that I can prepare a full lesson cycle.
4. As a teacher, I want each Teaching Card to clearly display its card type (`Vocabulary Card`, `Action & Concept Card`, `Situation Card`, `Grammar Pattern Card`, or `Conversation Card`), so that I know the pedagogical intent of the card at a glance.
5. As a teacher, I want the Front of every Teaching Card to be a text-free clean flat-vector illustration with only a small corner ID, so that pre-literacy children focus on visual meaning rather than decoding letters.
6. As a teacher, I want the Back of every Teaching Card to be 100% in English with concise prompts (`Target Vocabulary`, `Main Dialogue`, `Explore & Discover`, `Personal Connection`, `Language Expansion`), so that I maintain full English immersion during live sessions.
7. As a teacher, I want a compact 3-tier response cue on the back of every Teaching Card (silent/Arabic, single word, full phrase), so that I know how to respond and recast naturally without breaking flow.
8. As a teacher, I want to print a unit's Teaching Cards as double-sided A6 cards arranged 4-up on A4 paper, so that I can cut and use durable physical cards in 1-on-1 or small-group sessions.
9. As a teacher, I want front and back A4 print sheets aligned for duplex printing (4-up A6), so that each card's illustration matches its corresponding script when cut.
10. As a teacher, I want a QR code on the back of every Teaching Card that links to the unit's A4 Teacher Sheet anchored to that specific card, so that I can quickly check pronunciation and teaching notes before or after a session.
11. As a teacher, I want one A4 Teacher Sheet per Unit containing American English IPA pronunciation, audio references, TPR/prop suggestions, teaching notes, and common mistakes for every card in the unit, so that I have a single preparation reference.
12. As a teacher, I want to print or export the A4 Teacher Sheet using the platform's existing print/PDF workflow, so that my experience matches the Math and Reading domains.
13. As a curriculum author, I want every item in the Master Curriculum Taxonomy to belong to one of the three Libraries (`Vocabulary`, `Language Structure`, `Communication`) and 42 canonical categories, so that curriculum coverage is systematic and auditable.
14. As a curriculum author, I want every taxonomy node to declare typed relationships (`prerequisites`, `linked_structures`, `expands_to`), so that cross-links (such as `He` → `is`, `his`, `him`, `does`) are explicit and machine-verifiable.
15. As a curriculum author, I want automated validation to reject any dangling taxonomy reference, unknown category, or non-text-free card front, so that curriculum integrity is enforced before release.

## Implementation Decisions

- **Domain Independence**: Follow ADR-0007 (independent domain modules with a shared hub). The Spoken English domain owns its page tree under `/english`, its curriculum data modules, and its card/sheet components while reusing the platform's shared print/PDF and QR infrastructure (ADR-0017, ADR-0019, ADR-0020).
- **Physical Card & Sheet Contract**: Follow ADR-0021. Teaching Cards are A6 (`105mm × 148mm`) laid out 4-up on A4 sheets for duplex printing. Card fronts are strictly text-free illustrations with only a corner card ID; card backs are 100% English with no Arabic text or phonetic respelling.
- **QR-Linked Teacher Sheet**: Each unit produces one printable A4 Teacher Sheet route/document containing anchored sections (`#<card-id>`) for all cards in the unit. Every Teaching Card's QR code encodes the URL pointing to its anchored section on the Teacher Sheet.
- **Structured Taxonomy & Unit Schema**: The Master Curriculum Taxonomy and Unit definitions are stored as typed JSON data with three Acquisition Levels (`L1` Foundation, `L2` Guided Expression, `L3` Spontaneous Conversation), 42 categories across three libraries, five card types, and typed relationship arrays (`prerequisites`, `linked_structures`, `expands_to`).
- **Pilot Scope**: Ship Level 1 Unit 1 ("Me & My World", 12 cards: 4 Vocabulary, 3 Action & Concept, 2 Grammar Pattern, 2 Situation, 1 Conversation) end-to-end as the reference implementation.
- **Visual Illustration Contract**: Card fronts render clean flat-vector visual scenes or SVG compositions matching each card's `illustration_brief`, strictly free of text and speech bubbles.

## Testing Decisions

- **Good Test Principles**: Test external behavior and curriculum invariants (data integrity, route rendering, print/QR contract, card-front text-free rule) rather than internal component state or CSS class names.
- **Primary Testing Seams**:
  1. **Curriculum & Taxonomy Registry Seam**: Test the English curriculum loader/validator module directly to verify schema validity, category membership across all 42 categories, zero dangling `prerequisites`/`linked_structures`/`expands_to`/`taxonomy_refs`, and the `text_free` front invariant for all cards.
  2. **UI, Print & QR Seam**: Test the `/english` domain routes, 4-up A6 card sheet rendering, and A4 Teacher Sheet anchored rendering + QR URL generation through component and route tests.
- **Prior Art**: Follow the patterns established in the Reading domain catalog tests, Reading printable sheets tests, and shared print-modal/QR tests.

## Out of Scope

- Authoring full card decks for all units across Levels 1, 2, and 3 beyond Pilot Unit 1 ("Me & My World").
- Recording, hosting, or streaming live MP3/audio files (cards and Teacher Sheets carry `audio_ref` identifiers ready for future audio wiring).
- Interactive child-facing digital games, speech recognition, or student progress tracking accounts.
- Any Arabic UI or Arabic text on the Teaching Cards themselves.

## Further Notes

- Canonical domain terminology is defined in `GLOSSARY.md` under `Spoken English Acquisition`.
- Architectural rationale for A6 English-only cards and QR-linked A4 Teacher Sheets is recorded in ADR-0021.
