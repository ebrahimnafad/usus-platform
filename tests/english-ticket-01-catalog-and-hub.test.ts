import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EnglishPage from "@/app/english/page";
import {
  MASTER_TAXONOMY,
  PILOT_UNIT_1,
  ENGLISH_UNITS,
  LIBRARY_LABELS,
  CARD_TYPE_LABELS,
  getAcquisitionLevels,
  getAcquisitionLevel,
  getAllCategories,
  getTaxonomyItem,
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
  });

  describe("/english Level Hub Route", () => {
    it("renders the three Acquisition Levels, Pilot Unit 1 ('Me & My World'), 12 Teaching Cards, card-type badges, and taxonomy links", () => {
      const html = renderToStaticMarkup(React.createElement(EnglishPage));

      // Three Acquisition Levels
      expect(html).toContain("Foundation");
      expect(html).toContain("Guided Expression");
      expect(html).toContain("Spontaneous Conversation");

      // Pilot Unit 1
      expect(html).toContain("L1-U1");
      expect(html).toContain("Me &amp; My World");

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

      // Taxonomy links & libraries
      expect(html).toContain("voc.food.apple");
      expect(html).toContain("com.conv.play_and_share");
      expect(html).toContain("Vocabulary");
      expect(html).toContain("Language Structure");
      expect(html).toContain("Communication");
    });
  });
});
