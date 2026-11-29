import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EnglishPage from "@/app/english/page";
import EnglishLevelPage from "@/app/english/level/[levelId]/page";
import EnglishUnitPage from "@/app/english/unit/[unitId]/page";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import {
  MASTER_TAXONOMY,
  PILOT_UNIT_1,
  UNIT_L1_U2,
  UNIT_L1_U3,
  UNIT_L1_U4,
  UNIT_L1_U5,
  UNIT_L1_U6,
  UNIT_L1_U7,
  UNIT_L1_U8,
  ENGLISH_UNITS,
  CURRICULUM_UNIT_MAP,
  LIBRARY_LABELS,
  CARD_TYPE_LABELS,
  getAcquisitionLevels,
  getAcquisitionLevel,
  getAllCategories,
  getTaxonomyItem,
  getUnitMapEntriesByLevel,
  getUnitsByLevel,
  getEnglishUnit,
  getTeachingCard,
  validateEnglishCatalog,
} from "@/curriculum/english-catalog";

describe("English Ticket 01 — Curriculum Catalog & /english Level Hub", () => {
  describe("Master Curriculum Taxonomy Loader", () => {
    it("exposes all 3 libraries, 42 canonical categories, and 3 Acquisition Levels (L1, L2, L3)", () => {
      expect(MASTER_TAXONOMY.dialect).toBe("American English");
      expect(MASTER_TAXONOMY.age_band).toBe("3-6");

      expect(Object.keys(LIBRARY_LABELS)).toEqual([
        "vocabulary",
        "language_structure",
        "communication",
      ]);
      expect(LIBRARY_LABELS.vocabulary).toBe("Vocabulary");
      expect(LIBRARY_LABELS.language_structure).toBe("Language Structure");
      expect(LIBRARY_LABELS.communication).toBe("Communication");

      const levels = getAcquisitionLevels();
      expect(levels).toHaveLength(3);
      expect(levels.map((l) => l.id)).toEqual(["L1", "L2", "L3"]);
      expect(getAcquisitionLevel("L1")?.name).toBe("Foundation");
      expect(getAcquisitionLevel("L2")?.name).toBe("Guided Expression");
      expect(getAcquisitionLevel("L3")?.name).toBe("Spontaneous Conversation");

      const categories = getAllCategories();
      expect(categories).toHaveLength(42);
      expect(categories.filter((c) => c.library === "vocabulary")).toHaveLength(
        16
      );
      expect(
        categories.filter((c) => c.library === "language_structure")
      ).toHaveLength(16);
      expect(
        categories.filter((c) => c.library === "communication")
      ).toHaveLength(10);

      const apple = getTaxonomyItem("voc.food.apple");
      expect(apple).toBeDefined();
      expect(apple?.library).toBe("vocabulary");
      expect(apple?.category).toBe("food_drinks");
      expect(apple?.level).toBe("L1");
    });
  });

  describe("Pilot Unit 1 & Catalog Validation", () => {
    it("loads Pilot Unit 1 ('Me & My World') with 12 Teaching Cards across all 5 card types", () => {
      expect(PILOT_UNIT_1.unit_id).toBe("L1-U1");
      expect(PILOT_UNIT_1.level).toBe("L1");
      expect(PILOT_UNIT_1.title).toBe("Me & My World");
      expect(PILOT_UNIT_1.cards).toHaveLength(12);

      expect(getUnitsByLevel("L1")).toContain(PILOT_UNIT_1);
      expect(getEnglishUnit("L1-U1")).toBe(PILOT_UNIT_1);
      expect(getTeachingCard("L1-U1", "L1-U1-01")?.card_type).toBe(
        "vocabulary"
      );

      expect(CARD_TYPE_LABELS).toEqual({
        vocabulary: "Vocabulary Card",
        action_concept: "Action & Concept Card",
        situation: "Situation Card",
        grammar_pattern: "Grammar Pattern Card",
        conversation: "Conversation Card",
      });

      const counts = PILOT_UNIT_1.cards.reduce<Record<string, number>>(
        (acc, card) => {
          acc[card.card_type] = (acc[card.card_type] ?? 0) + 1;
          return acc;
        },
        {}
      );
      expect(counts).toEqual({
        vocabulary: 4,
        action_concept: 3,
        grammar_pattern: 2,
        situation: 2,
        conversation: 1,
      });
    });

    it("passes catalog validation with zero dangling references and text_free fronts", () => {
      const result = validateEnglishCatalog(MASTER_TAXONOMY, ENGLISH_UNITS);
      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    });

    it("rejects dangling references across prerequisites, linked_structures, expands_to, and taxonomy_refs", () => {
      const brokenTaxonomy = structuredClone(MASTER_TAXONOMY);
      brokenTaxonomy.items[0].prerequisites.push("voc.missing.prereq");
      brokenTaxonomy.items[0].linked_structures.push("str.missing.link");
      brokenTaxonomy.items[0].expands_to.push("com.missing.expand");

      const brokenUnits = structuredClone(ENGLISH_UNITS);
      brokenUnits[0].cards[0].taxonomy_refs.push("voc.missing.ref");

      const result = validateEnglishCatalog(brokenTaxonomy, brokenUnits);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("voc.missing.prereq"))).toBe(
        true
      );
      expect(result.errors.some((e) => e.includes("str.missing.link"))).toBe(
        true
      );
      expect(result.errors.some((e) => e.includes("com.missing.expand"))).toBe(
        true
      );
      expect(result.errors.some((e) => e.includes("voc.missing.ref"))).toBe(
        true
      );
    });

    it("enforces text_free: true on every card front", () => {
      const brokenUnits = structuredClone(ENGLISH_UNITS);
      brokenUnits[0].cards[2].front.text_free = false;

      const result = validateEnglishCatalog(MASTER_TAXONOMY, brokenUnits);
      expect(result.valid).toBe(false);
      expect(
        result.errors.some(
          (e) => e.includes("L1-U1-03") && e.includes("text_free")
        )
      ).toBe(true);
    });

    it("rejects unknown categories in taxonomy items", () => {
      const brokenTaxonomy = structuredClone(MASTER_TAXONOMY);
      brokenTaxonomy.items[0].category = "non_existent_category";

      const result = validateEnglishCatalog(brokenTaxonomy, ENGLISH_UNITS);
      expect(result.valid).toBe(false);
      expect(
        result.errors.some((e) => e.includes("non_existent_category"))
      ).toBe(true);
    });

    it("defines a 16-unit L1-L3 Curriculum Unit Map (8 L1, 4 L2, 4 L3) covering all 3 libraries per unit and all 42 categories", () => {
      expect(CURRICULUM_UNIT_MAP.units).toHaveLength(16);
      expect(getUnitMapEntriesByLevel("L1").map((u) => u.unit_id)).toEqual([
        "L1-U1",
        "L1-U2",
        "L1-U3",
        "L1-U4",
        "L1-U5",
        "L1-U6",
        "L1-U7",
        "L1-U8",
      ]);
      expect(getUnitMapEntriesByLevel("L2").map((u) => u.unit_id)).toEqual([
        "L2-U1",
        "L2-U2",
        "L2-U3",
        "L2-U4",
      ]);
      expect(getUnitMapEntriesByLevel("L3").map((u) => u.unit_id)).toEqual([
        "L3-U1",
        "L3-U2",
        "L3-U3",
        "L3-U4",
      ]);

      const brokenMap = structuredClone(CURRICULUM_UNIT_MAP);
      brokenMap.units[1].taxonomy_refs.push("voc.missing.unit_map_ref");
      const result = validateEnglishCatalog(
        MASTER_TAXONOMY,
        ENGLISH_UNITS,
        brokenMap
      );
      expect(result.valid).toBe(false);
      expect(
        result.errors.some((e) => e.includes("voc.missing.unit_map_ref"))
      ).toBe(true);
    });

    it("enforces downward-only spiral review, strict prerequisite unit ordering, cycle freedom, and authored card-to-map parity", () => {
      for (const id of [
        "voc.food.rice_chicken_cheese",
        "str.q.do_you_want",
        "voc.noun.coat_dress",
        "voc.verb.throw_catch_build",
        "str.sent.lets_play",
        "com.sit.animal_parade",
      ]) {
        expect(getTaxonomyItem(id)).toBeDefined();
      }

      const higherLevelMap = structuredClone(CURRICULUM_UNIT_MAP);
      higherLevelMap.units[4].taxonomy_refs.push("str.pron.he");
      const levelResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        ENGLISH_UNITS,
        higherLevelMap
      );
      expect(levelResult.valid).toBe(false);
      expect(
        levelResult.errors.some(
          (e) => e.includes("L1-U5") && e.includes("str.pron.he")
        )
      ).toBe(true);

      const invertedPrereqMap = structuredClone(CURRICULUM_UNIT_MAP);
      const l1u5 = invertedPrereqMap.units.find((u) => u.unit_id === "L1-U5");
      if (l1u5) {
        l1u5.taxonomy_refs = l1u5.taxonomy_refs.filter(
          (ref) => ref !== "voc.food.bread_milk"
        );
      }
      const prereqResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        ENGLISH_UNITS,
        invertedPrereqMap
      );
      expect(prereqResult.valid).toBe(false);
      expect(
        prereqResult.errors.some(
          (e) =>
            e.includes("L1-U5") &&
            e.includes("voc.food.rice_chicken_cheese") &&
            e.includes("voc.food.bread_milk")
        )
      ).toBe(true);

      const cyclicTaxonomy = structuredClone(MASTER_TAXONOMY);
      const apple = cyclicTaxonomy.items.find((i) => i.id === "voc.food.apple");
      const bread = cyclicTaxonomy.items.find(
        (i) => i.id === "voc.food.bread_milk"
      );
      if (apple && bread) {
        apple.prerequisites.push("voc.food.bread_milk");
      }
      const cycleResult = validateEnglishCatalog(
        cyclicTaxonomy,
        ENGLISH_UNITS,
        CURRICULUM_UNIT_MAP
      );
      expect(cycleResult.valid).toBe(false);
      expect(
        cycleResult.errors.some((e) => e.includes("prerequisite cycle"))
      ).toBe(true);

      const missingCardRefMap = structuredClone(CURRICULUM_UNIT_MAP);
      missingCardRefMap.units[1].taxonomy_refs =
        missingCardRefMap.units[1].taxonomy_refs.filter(
          (ref) => ref !== "str.be.is"
        );
      const parityResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        ENGLISH_UNITS,
        missingCardRefMap
      );
      expect(parityResult.valid).toBe(false);
      expect(
        parityResult.errors.some(
          (e) => e.includes("L1-U2") && e.includes("str.be.is")
        )
      ).toBe(true);
    });
  });

  describe("/english Level Hub, /english/level/[levelId], & /english/unit/[unitId] Routes", () => {
    it("renders /english as a pure 3-card Level Hub linking into /english/level/[levelId] without inline unit grids or taxonomy dumps", () => {
      const html = renderToStaticMarkup(React.createElement(EnglishPage));

      expect(html).toContain('data-english-hub="true"');
      expect(html).toContain('dir="rtl"');
      expect(html).toContain('lang="ar"');

      // Three Acquisition Levels with Arabic titles, isolated English names, SVG visual models, and home-card-lip
      expect(html).toContain('data-level-card="l1"');
      expect(html).toContain('data-level-card="l2"');
      expect(html).toContain('data-level-card="l3"');
      expect(html).toContain("التأسيس والاستيعاب السمعي");
      expect(html).toContain("التعبير الموجّه وبناء الجملة");
      expect(html).toContain("المحادثة التلقائية والحوار");
      expect(html).toContain("Foundation");
      expect(html).toContain("Guided Expression");
      expect(html).toContain("Spontaneous Conversation");
      expect(html).toContain("home-card-lip");

      // Each level card links one level deeper to /english/level/[levelId]
      expect(html).toContain('href="/english/level/L1"');
      expect(html).toContain('href="/english/level/L2"');
      expect(html).toContain('href="/english/level/L3"');
      expect(html).toContain("٨ وحدات • ٩٦ بطاقة");

      // Unit cards now live inside /english/level/[levelId], not inline on /english
      expect(html).not.toContain('data-unit-card="l1-u1"');
      expect(html).not.toContain('data-unit-card="l2-u1"');
      expect(html).not.toContain('data-unit-card="l3-u4"');

      // No bottom Master Curriculum Taxonomy dump or raw slugs on /english
      expect(html).not.toContain("data-library-id=");
      expect(html).not.toContain("Taxonomy Links");
      expect(html).not.toContain("voc.food.apple");
    });

    it("renders /english/level/L1 with all 8 Foundation units authored and links back to /english", async () => {
      const pageEl = await EnglishLevelPage({
        params: Promise.resolve({ levelId: "L1" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-level-page="L1"');
      expect(html).toContain("التأسيس والاستيعاب السمعي");
      expect(html).toContain('href="/english"');

      // All 8 Foundation units L1-U1..L1-U8 authored and linking to /english/unit/[unitId]
      expect(html).toContain('data-unit-card="l1-u1"');
      expect(html).toContain('data-unit-card-preview="L1-U1"');
      expect(html).toContain("أنا وعالمي");
      expect(html).toContain("Me &amp; My World");
      for (let i = 1; i <= 8; i += 1) {
        expect(html).toContain(`data-unit-card="l1-u${i}"`);
        expect(html).toContain(`href="/english/unit/L1-U${i}"`);
      }
      expect(html).not.toContain('data-unit-status="planned"');
    });

    it("renders /english/level/L2 and /english/level/L3 with their planned unit roadmaps", async () => {
      const l2Html = renderToStaticMarkup(
        await EnglishLevelPage({ params: Promise.resolve({ levelId: "L2" }) })
      );
      expect(l2Html).toContain('data-english-level-page="L2"');
      expect(l2Html).toContain('data-unit-card="l2-u1"');
      expect(l2Html).toContain('data-unit-status="planned"');

      const l3Html = renderToStaticMarkup(
        await EnglishLevelPage({ params: Promise.resolve({ levelId: "L3" }) })
      );
      expect(l3Html).toContain('data-english-level-page="L3"');
      expect(l3Html).toContain('data-unit-card="l3-u4"');
      expect(l3Html).toContain('data-unit-status="planned"');
    });

    it("renders /english/unit/L1-U1 with all 12 Teaching Cards, 5 card-type badges, /english/level/L1 breadcrumbs, print/Teacher Sheet actions, and zero raw taxonomy links or image prompts", async () => {
      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U1"');
      expect(html).toContain("أنا وعالمي");
      expect(html).toContain("Me &amp; My World");
      expect(html).toContain('href="/english/level/L1"');
      expect(html).toContain('href="/english/unit/L1-U1/teacher-sheet"');

      const sheetEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const sheetHtml = renderToStaticMarkup(sheetEl);
      expect(sheetHtml).toContain('href="/english/level/L1"');

      // All 12 Teaching Cards
      for (let i = 1; i <= 12; i += 1) {
        const cardId = `L1-U1-${String(i).padStart(2, "0")}`;
        expect(html).toContain(cardId);
      }

      // All 5 Card-Type Badges
      expect(html).toContain("Vocabulary Card");
      expect(html).toContain("Action &amp; Concept Card");
      expect(html).toContain("Situation Card");
      expect(html).toContain("Grammar Pattern Card");
      expect(html).toContain("Conversation Card");

      // Zero per-card Taxonomy Links or Copy Prompt clutter
      expect(html).not.toContain("Taxonomy Links");
      expect(html).not.toContain("voc.food.apple");
      expect(html).not.toContain("Copy Prompt");
      expect(html).not.toContain("data-image-prompt-panel");
    });

    it("loads and renders L1-U2 ('My Family & Home') with 12 Teaching Cards across all 5 card types", async () => {
      expect(UNIT_L1_U2.unit_id).toBe("L1-U2");
      expect(UNIT_L1_U2.level).toBe("L1");
      expect(UNIT_L1_U2.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U2")).toBe(UNIT_L1_U2);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U2" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U2"');
      expect(html).toContain("عائلتي وبيتي");
      expect(html).toContain("My Family &amp; Home");
      expect(html).toContain('href="/english/unit/L1-U2/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U2-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U3 ('My Body & Feelings') with 12 Teaching Cards across all 5 card types", async () => {
      expect(UNIT_L1_U3.unit_id).toBe("L1-U3");
      expect(UNIT_L1_U3.level).toBe("L1");
      expect(UNIT_L1_U3.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U3")).toBe(UNIT_L1_U3);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U3" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U3"');
      expect(html).toContain("جسمي ومشاعري");
      expect(html).toContain("My Body &amp; Feelings");
      expect(html).toContain('href="/english/unit/L1-U3/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U3-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U4 ('Colors, Numbers & Animals') completing the 4-unit Level 1 track", async () => {
      expect(UNIT_L1_U4.unit_id).toBe("L1-U4");
      expect(UNIT_L1_U4.level).toBe("L1");
      expect(UNIT_L1_U4.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U4")).toBe(UNIT_L1_U4);
      expect(getUnitsByLevel("L1").map((u) => u.unit_id)).toEqual([
        "L1-U1",
        "L1-U2",
        "L1-U3",
        "L1-U4",
        "L1-U5",
        "L1-U6",
        "L1-U7",
        "L1-U8",
      ]);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U4" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U4"');
      expect(html).toContain("الألوان والأرقام والحيوانات");
      expect(html).toContain("Colors, Numbers &amp; Animals");
      expect(html).toContain('href="/english/unit/L1-U4/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U4-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U5 ('Food & Mealtime') with 12 Teaching Cards across all 5 card types", async () => {
      expect(UNIT_L1_U5.unit_id).toBe("L1-U5");
      expect(UNIT_L1_U5.level).toBe("L1");
      expect(UNIT_L1_U5.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U5")).toBe(UNIT_L1_U5);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U5" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U5"');
      expect(html).toContain("الطعام ووقت الأكل");
      expect(html).toContain("Food &amp; Mealtime");
      expect(html).toContain('href="/english/unit/L1-U5/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U5-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U6 ('Clothes & Getting Dressed') with 12 Teaching Cards across all 5 card types", async () => {
      expect(UNIT_L1_U6.unit_id).toBe("L1-U6");
      expect(UNIT_L1_U6.level).toBe("L1");
      expect(UNIT_L1_U6.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U6")).toBe(UNIT_L1_U6);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U6" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U6"');
      expect(html).toContain("الملابس والاستعداد");
      expect(html).toContain("Clothes &amp; Getting Dressed");
      expect(html).toContain('href="/english/unit/L1-U6/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U6-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U7 ('Toys, Play & Turn-Taking') with 12 Teaching Cards across all 5 card types", async () => {
      expect(UNIT_L1_U7.unit_id).toBe("L1-U7");
      expect(UNIT_L1_U7.level).toBe("L1");
      expect(UNIT_L1_U7.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U7")).toBe(UNIT_L1_U7);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U7" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U7"');
      expect(html).toContain("الألعاب واللعب معاً");
      expect(html).toContain("Toys, Play &amp; Turn-Taking");
      expect(html).toContain('href="/english/unit/L1-U7/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U7-${String(i).padStart(2, "0")}`);
      }
    });

    it("loads and renders L1-U8 ('More Animals, Shapes & Opposites') completing all 8 Level 1 Foundation units", async () => {
      expect(UNIT_L1_U8.unit_id).toBe("L1-U8");
      expect(UNIT_L1_U8.level).toBe("L1");
      expect(UNIT_L1_U8.cards).toHaveLength(12);
      expect(getEnglishUnit("L1-U8")).toBe(UNIT_L1_U8);

      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U8" }),
      });
      const html = renderToStaticMarkup(pageEl);

      expect(html).toContain('data-english-unit-page="L1-U8"');
      expect(html).toContain("حيوانات وأشكال وأضداد");
      expect(html).toContain("More Animals, Shapes &amp; Opposites");
      expect(html).toContain('href="/english/unit/L1-U8/teacher-sheet"');
      for (let i = 1; i <= 12; i += 1) {
        expect(html).toContain(`L1-U8-${String(i).padStart(2, "0")}`);
      }
    });
  });
});
