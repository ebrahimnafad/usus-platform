import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import {
  MASTER_TAXONOMY,
  ENGLISH_UNITS,
  PILOT_UNIT_1,
  UNIT_L1_U5,
  getTaxonomyItem,
  validateEnglishCatalog,
  resolveCardTaxonomyLinks,
} from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { TeachingCardBackFace } from "@/components/english/TeachingCardFaces";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";
import { decodeHtmlEntities, stripHtmlTags } from "./helpers/html";

const ARABIC_RE = /[\u0600-\u06FF]/;

describe("English Ticket 06 — Arabic Teacher Sheet Guidance, Unit Pacing & Taxonomy Links", () => {
  describe("Catalog, Arabic Teacher Sheet & Pacing Validation Seam", () => {
    it("authors L1-U1 teacher_sheet pedagogical fields in Arabic while keeping fronts/backs 100% English-only", () => {
      for (const card of PILOT_UNIT_1.cards) {
        expect(ARABIC_RE.test(card.teacher_sheet.tpr_and_props)).toBe(true);
        expect(ARABIC_RE.test(card.teacher_sheet.teaching_notes)).toBe(true);
        expect(ARABIC_RE.test(card.teacher_sheet.common_mistakes)).toBe(true);

        // American IPA remains in English/IPA notation without Arabic
        expect(ARABIC_RE.test(card.teacher_sheet.ipa_american)).toBe(false);

        // Front & Back remain 100% English-only on canonical 4-zone fields
        expect(ARABIC_RE.test(card.front.illustration_brief)).toBe(false);
        expect(ARABIC_RE.test(card.back.main_dialogue)).toBe(false);
        expect(card.back.play_steps).toHaveLength(3);
        for (const step of card.back.play_steps) {
          expect(step.label.trim().length).toBeGreaterThan(0);
          expect(step.prompt.trim().length).toBeGreaterThan(0);
          expect(ARABIC_RE.test(step.label)).toBe(false);
          expect(ARABIC_RE.test(step.prompt)).toBe(false);
        }
        expect(card.back.support_ladder.steps).toHaveLength(3);
        for (const rung of card.back.support_ladder.steps) {
          expect(rung.trim().length).toBeGreaterThan(0);
          expect(ARABIC_RE.test(rung)).toBe(false);
        }
        expect("silent_tip" in card.back.support_ladder).toBe(false);
        if (card.back.pattern_chips !== undefined) {
          expect(card.back.pattern_chips.length).toBeGreaterThan(0);
          for (const chip of card.back.pattern_chips) {
            expect(ARABIC_RE.test(chip.role)).toBe(false);
            expect(ARABIC_RE.test(chip.pattern)).toBe(false);
          }
        }
        expect("explore_and_discover" in card.back).toBe(false);
        expect("personal_connection" in card.back).toBe(false);
        expect("language_expansion" in card.back).toBe(false);
        expect("response_cues" in card.back).toBe(false);
      }

      const result = validateEnglishCatalog(MASTER_TAXONOMY, ENGLISH_UNITS);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("requires valid play_steps and support_ladder on Teaching Card backs while keeping pattern_chips optional", () => {
      // Non-grammar cards omit pattern_chips and remain valid; grammar_pattern cards include pattern_chips
      const nonGrammarCards = PILOT_UNIT_1.cards.filter(
        (c) => c.card_type !== "grammar_pattern"
      );
      const grammarCards = PILOT_UNIT_1.cards.filter(
        (c) => c.card_type === "grammar_pattern"
      );
      expect(
        nonGrammarCards.every((c) => c.back.pattern_chips === undefined)
      ).toBe(true);
      expect(
        grammarCards.every(
          (c) =>
            Array.isArray(c.back.pattern_chips) &&
            c.back.pattern_chips.length > 0
        )
      ).toBe(true);

      // Missing/empty play_steps fails validation
      const missingPlayStepsUnits = structuredClone(ENGLISH_UNITS);
      missingPlayStepsUnits[0].cards[0].back.play_steps = [];
      const missingPlayStepsResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        missingPlayStepsUnits
      );
      expect(missingPlayStepsResult.valid).toBe(false);
      expect(
        missingPlayStepsResult.errors.some(
          (e) => e.includes("L1-U1-01") && e.includes("back.play_steps")
        )
      ).toBe(true);

      // Malformed play_steps entry fails validation
      const emptyPlayPromptUnits = structuredClone(ENGLISH_UNITS);
      emptyPlayPromptUnits[0].cards[0].back.play_steps[1].prompt = "   ";
      const emptyPlayPromptResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        emptyPlayPromptUnits
      );
      expect(emptyPlayPromptResult.valid).toBe(false);
      expect(
        emptyPlayPromptResult.errors.some(
          (e) =>
            e.includes("L1-U1-01") && e.includes("back.play_steps[1].prompt")
        )
      ).toBe(true);

      // Malformed support_ladder fails validation
      const malformedLadderUnits = structuredClone(ENGLISH_UNITS);
      malformedLadderUnits[0].cards[0].back.support_ladder.steps[1] = "   ";
      const malformedLadderResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        malformedLadderUnits
      );
      expect(malformedLadderResult.valid).toBe(false);
      expect(
        malformedLadderResult.errors.some(
          (e) =>
            e.includes("L1-U1-01") && e.includes("back.support_ladder.steps[1]")
        )
      ).toBe(true);

      // TeachingCardBackFace renders directly from canonical play_steps and support_ladder
      for (const card of PILOT_UNIT_1.cards) {
        const backHtml = decodeHtmlEntities(
          renderToStaticMarkup(
            React.createElement(TeachingCardBackFace, { card })
          )
        );
        for (const step of card.back.play_steps) {
          expect(backHtml).toContain(step.label);
          expect(backHtml).toContain(step.prompt);
        }
        for (const rung of card.back.support_ladder.steps) {
          expect(backHtml).toContain(rung);
        }
        expect(backHtml).toContain("① GESTURE");
        expect(backHtml).toContain("② WORD");
        expect(backHtml).toContain("③ PHRASE");
      }
    });

    it("continues to reject Arabic script on Teaching Card backs while permitting Arabic on teacher_sheet", () => {
      const brokenUnits = structuredClone(ENGLISH_UNITS);
      brokenUnits[0].cards[0].back.main_dialogue = "تفاحة حمراء";

      const result = validateEnglishCatalog(MASTER_TAXONOMY, brokenUnits);
      expect(result.valid).toBe(false);
      expect(
        result.errors.some(
          (e) => e.includes("L1-U1-01") && e.includes("100% English")
        )
      ).toBe(true);
    });

    it("defines a 4–5 session Unit Pacing & Spiral Review plan for L1-U1 covering all 12 cards with review slots", () => {
      const pacing = PILOT_UNIT_1.pacing;
      expect(pacing).toBeDefined();
      expect(pacing!.length).toBeGreaterThanOrEqual(4);
      expect(pacing!.length).toBeLessThanOrEqual(5);

      const introducedCards = pacing!.flatMap((s) => s.new_card_ids);
      expect(introducedCards).toHaveLength(12);
      expect(new Set(introducedCards).size).toBe(12);
      for (const card of PILOT_UNIT_1.cards) {
        expect(introducedCards).toContain(card.card_id);
      }

      const totalReviewSlots = pacing!.reduce(
        (sum, s) => sum + s.review_card_ids.length,
        0
      );
      expect(totalReviewSlots).toBeGreaterThan(0);

      // Rejects dangling card IDs in pacing
      const brokenUnits = structuredClone(ENGLISH_UNITS);
      brokenUnits[0].pacing![0].review_card_ids.push("L1-U1-99");
      const result = validateEnglishCatalog(MASTER_TAXONOMY, brokenUnits);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.includes("L1-U1-99"))).toBe(true);
    });

    it("populates prop_tag_ar for all 12 L1-U1 cards and validates prop_tag_ar in validateEnglishCatalog", () => {
      for (const card of PILOT_UNIT_1.cards) {
        expect(card.teacher_sheet.prop_tag_ar).toBeDefined();
        expect(card.teacher_sheet.prop_tag_ar!.trim().length).toBeGreaterThan(
          0
        );
        expect(ARABIC_RE.test(card.teacher_sheet.prop_tag_ar!)).toBe(true);
      }

      const emptyPropTagUnits = structuredClone(ENGLISH_UNITS);
      emptyPropTagUnits[0].cards[0].teacher_sheet.prop_tag_ar = "   ";
      const emptyResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        emptyPropTagUnits
      );
      expect(emptyResult.valid).toBe(false);
      expect(emptyResult.errors.some((e) => e.includes("prop_tag_ar"))).toBe(
        true
      );

      const englishOnlyPropTagUnits = structuredClone(ENGLISH_UNITS);
      englishOnlyPropTagUnits[0].cards[0].teacher_sheet.prop_tag_ar =
        "Red apple";
      const englishOnlyResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        englishOnlyPropTagUnits
      );
      expect(englishOnlyResult.valid).toBe(false);
      expect(
        englishOnlyResult.errors.some((e) => e.includes("prop_tag_ar"))
      ).toBe(true);
    });

    it("defines 6 consolidated unit_props for L1-U1 and validates unit_props fields in validateEnglishCatalog", () => {
      expect(PILOT_UNIT_1.unit_props).toBeDefined();
      expect(PILOT_UNIT_1.unit_props).toHaveLength(6);
      for (const prop of PILOT_UNIT_1.unit_props!) {
        expect(prop.icon.trim().length).toBeGreaterThan(0);
        expect(ARABIC_RE.test(prop.label_ar)).toBe(true);
        expect(prop.label_en.trim().length).toBeGreaterThan(0);
        expect(ARABIC_RE.test(prop.label_en)).toBe(false);
      }

      const emptyLabelUnits = structuredClone(ENGLISH_UNITS);
      emptyLabelUnits[0].unit_props![0].label_ar = "   ";
      const emptyResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        emptyLabelUnits
      );
      expect(emptyResult.valid).toBe(false);
      expect(emptyResult.errors.some((e) => e.includes("unit_props"))).toBe(
        true
      );

      const arabicInEnUnits = structuredClone(ENGLISH_UNITS);
      arabicInEnUnits[0].unit_props![0].label_en = "تفاحة";
      const arabicInEnResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        arabicInEnUnits
      );
      expect(arabicInEnResult.valid).toBe(false);
      expect(
        arabicInEnResult.errors.some((e) => e.includes("unit_props"))
      ).toBe(true);

      const englishOnlyArUnits = structuredClone(ENGLISH_UNITS);
      englishOnlyArUnits[0].unit_props![0].label_ar = "Red apple";
      const englishOnlyArResult = validateEnglishCatalog(
        MASTER_TAXONOMY,
        englishOnlyArUnits
      );
      expect(englishOnlyArResult.valid).toBe(false);
      expect(
        englishOnlyArResult.errors.some((e) => e.includes("unit_props"))
      ).toBe(true);
    });

    it("resolves deduplicated prerequisites, linked_structures, and expands_to taxonomy items for each card", () => {
      // L1-U1-11 (Snack time) references com.sit.snack_time which has prerequisites:
      // voc.food.apple, voc.food.water, str.sent.i_want
      const card11 = PILOT_UNIT_1.cards.find((c) => c.card_id === "L1-U1-11")!;
      const resolved = resolveCardTaxonomyLinks(card11);

      expect(resolved.prerequisites.map((i: { id: string }) => i.id)).toEqual(
        expect.arrayContaining([
          "voc.food.apple",
          "voc.food.water",
          "str.sent.i_want",
        ])
      );
      expect(
        resolved.linked_structures.map((i: { id: string }) => i.id)
      ).toEqual(expect.arrayContaining(["com.social.please_thank_you"]));
      expect(resolved.expands_to.map((i: { id: string }) => i.id)).toEqual(
        expect.arrayContaining([
          "com.likes.i_like",
          "voc.adj.big_small",
          "com.req.can_i_have",
        ])
      );

      // Explicit deduplication edge case: voc.food.water and str.sent.i_want both link to
      // "com.sit.snack_time" and both expand to "com.req.can_i_have" — each must appear once
      const multiRefResolved = resolveCardTaxonomyLinks({
        ...card11,
        taxonomy_refs: ["voc.food.water", "str.sent.i_want"],
      });
      expect(
        multiRefResolved.linked_structures
          .filter((i: { id: string }) => i.id === "com.sit.snack_time")
          .map((i: { id: string }) => i.id)
      ).toEqual(["com.sit.snack_time"]);
      expect(
        multiRefResolved.expands_to
          .filter((i: { id: string }) => i.id === "com.req.can_i_have")
          .map((i: { id: string }) => i.id)
      ).toEqual(["com.req.can_i_have"]);

      // Every resolved item must exist in MASTER_TAXONOMY and be deduplicated
      for (const group of [
        resolved.prerequisites,
        resolved.linked_structures,
        resolved.expands_to,
      ]) {
        const ids = group.map((i: { id: string }) => i.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) {
          expect(getTaxonomyItem(id)).toBeDefined();
        }
      }
    });
  });

  describe("Printable Teacher Sheet & Route Seam", () => {
    it("renders the Unit Pacing & Spiral Review header with session breakdown and review cards", () => {
      const html = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );

      expect(html).toContain('data-unit-pacing="true"');
      expect(html).toContain("Unit Pacing &amp; Spiral Review");
      const plainText = stripHtmlTags(html);
      for (const session of PILOT_UNIT_1.pacing!) {
        expect(plainText).toContain(session.title_ar);
        expect(plainText).toContain(session.focus_ar);
        for (const cardId of session.new_card_ids) {
          expect(html).toContain(`href="#${cardId}"`);
        }
        for (const reviewId of session.review_card_ids) {
          expect(html).toContain(reviewId);
        }
      }
    });

    it("renders the Unit Prop Box (صندوق وسائل الوحدة) with printable checkboxes in the 6th slot of Page 1's pacing grid", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );
      const html = decodeHtmlEntities(rawHtml);
      const plainText = stripHtmlTags(rawHtml);

      expect(html).toContain('data-unit-prop-box="true"');
      expect(plainText).toContain("صندوق وسائل الوحدة");
      expect(plainText).toContain("Unit Prop Box");

      const checkboxes = html.match(/data-prop-checkbox="true"/g) ?? [];
      expect(checkboxes).toHaveLength(PILOT_UNIT_1.unit_props!.length);

      for (const prop of PILOT_UNIT_1.unit_props!) {
        expect(plainText).toContain(prop.icon);
        expect(plainText).toContain(prop.label_ar);
        expect(plainText).toContain(prop.label_en);
      }
    });

    it("renders Arabic pedagogical guidance and compact RTL taxonomy footer (يتطلب: / مرتبط بـ: / يُمهّد لـ:) with human-readable labels and zero raw slugs", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );
      const html = decodeHtmlEntities(rawHtml);
      const plainText = stripHtmlTags(rawHtml);

      for (const card of PILOT_UNIT_1.cards) {
        expect(plainText).toContain(card.teacher_sheet.tpr_and_props);
        expect(plainText).toContain(card.teacher_sheet.teaching_notes);
        expect(plainText).toContain(card.teacher_sheet.common_mistakes);
      }

      // Spot-check L1-U1-01 (apple) and L1-U1-11 (Snack time) taxonomy footers against
      // independently specified human-readable curriculum labels
      const card01FooterStart = html.indexOf(
        'data-card-taxonomy-links="L1-U1-01"'
      );
      const card01SectionEnd = html.indexOf("</section>", card01FooterStart);
      const card01FooterText = stripHtmlTags(
        html.slice(card01FooterStart, card01SectionEnd)
      );
      expect(card01FooterText).toContain("مرتبط بـ:");
      expect(card01FooterText).toContain("a / an");
      expect(card01FooterText).toContain("It is a [noun].");
      expect(card01FooterText).toContain("يُمهّد لـ:");
      expect(card01FooterText).toContain("I like... / I don't like...");
      expect(card01FooterText).toContain("big / small");

      const card11FooterStart = html.indexOf(
        'data-card-taxonomy-links="L1-U1-11"'
      );
      const card11SectionEnd = html.indexOf("</section>", card11FooterStart);
      const card11FooterText = stripHtmlTags(
        html.slice(card11FooterStart, card11SectionEnd)
      );
      expect(card11FooterText).toContain("يتطلب:");
      expect(card11FooterText).toContain("apple");
      expect(card11FooterText).toContain("water");
      expect(card11FooterText).toContain("I want [noun / more].");
      expect(card11FooterText).toContain("مرتبط بـ:");
      expect(card11FooterText).toContain("Please / Thank you / You're welcome");
      expect(card11FooterText).toContain("يُمهّد لـ:");
      expect(card11FooterText).toContain("Can I have...?");

      // Zero raw backend taxonomy slugs anywhere in the rendered Teacher Sheet
      expect(plainText).not.toMatch(/\b(?:voc|str|com)\.[a-z0-9_.]+\b/);
    });

    it("surfaces pacing and taxonomy links on /english/unit/L1-U1/teacher-sheet and /api/english-print-html", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const routeHtml = renderToStaticMarkup(pageEl);
      expect(routeHtml).toContain('data-unit-pacing="true"');
      expect(routeHtml).toContain('data-card-taxonomy-links="L1-U1-11"');

      const req = new NextRequest(
        "http://localhost:3000/api/english-print-html?unit=L1-U1"
      );
      const res = await getEnglishPrintHtml(req);
      const data = (await res.json()) as { html: string };
      expect(data.html).toContain('data-unit-pacing="true"');
      expect(data.html).toContain('data-card-taxonomy-links="L1-U1-11"');
    });

    it("renders all 5 Page 1 Unit Overview upgrades including human-readable session pills and cross-unit Spiral Review for L1-U5", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: UNIT_L1_U5,
        })
      );
      const plainText = stripHtmlTags(rawHtml);

      expect(rawHtml).toContain('data-session-rhythm="true"');
      expect(rawHtml).toContain('data-cross-unit-spiral="true"');
      expect(rawHtml).toContain('data-unit-language-snapshot="true"');
      expect(rawHtml).toContain('data-session-tracker="true"');

      // Human-readable session pills resolve vocabulary instead of raw IDs
      expect(plainText).toContain("١ · bread / milk");
      // Cross-unit Spiral Review surfaces earlier-unit sources (e.g. L1-U1, L1-U2)
      expect(plainText).toContain("L1-U1");
      expect(plainText).toContain("L1-U2");
      expect(plainText).toContain("cup / spoon");
    });
  });
});
