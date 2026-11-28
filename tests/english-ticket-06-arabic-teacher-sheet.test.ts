import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import {
  MASTER_TAXONOMY,
  ENGLISH_UNITS,
  PILOT_UNIT_1,
  getTaxonomyItem,
  validateEnglishCatalog,
  resolveCardTaxonomyLinks,
} from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";

const ARABIC_RE = /[\u0600-\u06FF]/;

function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ""));
}

describe("English Ticket 06 — Arabic Teacher Sheet Guidance, Unit Pacing & Taxonomy Links", () => {
  describe("Catalog, Arabic Teacher Sheet & Pacing Validation Seam", () => {
    it("authors L1-U1 teacher_sheet pedagogical fields in Arabic while keeping fronts/backs 100% English-only", () => {
      for (const card of PILOT_UNIT_1.cards) {
        expect(ARABIC_RE.test(card.teacher_sheet.tpr_and_props)).toBe(true);
        expect(ARABIC_RE.test(card.teacher_sheet.teaching_notes)).toBe(true);
        expect(ARABIC_RE.test(card.teacher_sheet.common_mistakes)).toBe(true);

        // American IPA remains in English/IPA notation without Arabic
        expect(ARABIC_RE.test(card.teacher_sheet.ipa_american)).toBe(false);

        // Front & Back remain 100% English-only
        expect(ARABIC_RE.test(card.front.illustration_brief)).toBe(false);
        expect(ARABIC_RE.test(card.back.main_dialogue)).toBe(false);
        expect(ARABIC_RE.test(card.back.explore_and_discover)).toBe(false);
        expect(ARABIC_RE.test(card.back.personal_connection)).toBe(false);
        expect(ARABIC_RE.test(card.back.language_expansion)).toBe(false);
      }

      const result = validateEnglishCatalog(MASTER_TAXONOMY, ENGLISH_UNITS);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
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

        const resolved = resolveCardTaxonomyLinks(card);
        for (const item of [
          ...resolved.prerequisites,
          ...resolved.linked_structures,
          ...resolved.expands_to,
        ]) {
          expect(plainText).toContain(item.label);
        }
      }

      // Spot-check L1-U1-11 taxonomy links section in RTL Arabic labels
      expect(html).toContain('data-card-taxonomy-links="L1-U1-11"');
      expect(plainText).toContain("يتطلب:");
      expect(plainText).toContain("مرتبط بـ:");
      expect(plainText).toContain("يُمهّد لـ:");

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
  });
});
