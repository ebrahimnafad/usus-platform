import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";
import {
  TeachingCardBackFace,
  TeachingCardFrontFace,
  TeachingCardView,
} from "@/components/english/TeachingCardView";
import EnglishPage from "@/app/english/page";

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;

describe("English Ticket 02 — Double-Sided Teaching Card View & Text-Free SVG Fronts", () => {
  describe("Text-Free SVG Fronts", () => {
    it("renders a clean flat-vector SVG illustration with zero <text> or <tspan> elements for all 12 Pilot Unit 1 cards", () => {
      for (const card of PILOT_UNIT_1.cards) {
        const svgHtml = renderToStaticMarkup(
          React.createElement(TeachingCardIllustration, {
            cardId: card.card_id,
          })
        );

        expect(svgHtml).toContain("<svg");
        expect(svgHtml).toContain(`data-illustration-id="${card.card_id}"`);
        expect(svgHtml).not.toMatch(/<text[\s>]/i);
        expect(svgHtml).not.toMatch(/<tspan[\s>]/i);
        expect(svgHtml.toLowerCase()).not.toContain("speech-bubble");
      }
    });

    it("renders TeachingCardFrontFace with only the corner card ID and no back-side text", () => {
      for (const card of PILOT_UNIT_1.cards) {
        const html = renderToStaticMarkup(
          React.createElement(TeachingCardFrontFace, { card })
        );

        expect(html).toContain(`data-card-face="front"`);
        expect(html).toContain(card.front.corner_id);
        expect(html).toContain("<svg");
        expect(html).not.toContain("Target Vocabulary");
        expect(html).not.toContain("Main Dialogue");
        expect(html).not.toContain(card.back.main_dialogue);
      }
    });
  });

  describe("100% English Card Backs", () => {
    it("renders all 5 prompt sections, 3-tier response cues, QR slot, and zero Arabic text across all 12 cards", () => {
      for (const card of PILOT_UNIT_1.cards) {
        const html = renderToStaticMarkup(
          React.createElement(TeachingCardBackFace, { card })
        );

        expect(html).toContain(`data-card-face="back"`);
        expect(html).toContain("Target Vocabulary");
        expect(html).toContain("Main Dialogue");
        expect(html).toContain("Explore &amp; Discover");
        expect(html).toContain("Personal Connection");
        expect(html).toContain("Language Expansion");

        for (const word of card.back.target_vocabulary) {
          expect(html).toContain(word);
        }
        expect(html).toContain("Silent / Arabic:");
        expect(html).toContain("Single Word:");
        expect(html).toContain("Full Phrase:");
        expect(html).toContain('data-qr-slot="true"');
        expect(html).toContain(`data-qr-target="${card.back.qr_target}"`);
        expect(html).toContain("<svg");
        expect(ARABIC_CHAR_RE.test(html)).toBe(false);
      }
    });
  });

  describe("Double-Sided Toggle & /english Integration", () => {
    it("supports rendering either Front or Back via TeachingCardView with Front/Back toggle buttons", () => {
      const card = PILOT_UNIT_1.cards[0];
      const frontHtml = renderToStaticMarkup(
        React.createElement(TeachingCardView, { card, initialSide: "front" })
      );
      expect(frontHtml).toContain('data-card-face="front"');
      expect(frontHtml).toContain(">Front<");
      expect(frontHtml).toContain(">Back<");

      const backHtml = renderToStaticMarkup(
        React.createElement(TeachingCardView, { card, initialSide: "back" })
      );
      expect(backHtml).toContain('data-card-face="back"');
      expect(backHtml).toContain("Target Vocabulary");
    });

    it("renders all 12 Pilot Unit 1 double-sided Teaching Cards inside /english with Front/Back controls", () => {
      const html = renderToStaticMarkup(React.createElement(EnglishPage));

      for (const card of PILOT_UNIT_1.cards) {
        expect(html).toContain(`data-teaching-card="${card.card_id}"`);
        const hasWebp = html.includes(
          `src="/images/english/${card.card_id}.webp"`
        );
        const hasSvgFallback = html.includes(
          `data-illustration-id="${card.card_id}"`
        );
        expect(hasWebp || hasSvgFallback).toBe(true);
      }
      expect(html).toContain("All Fronts");
      expect(html).toContain("All Backs");
    });
  });
});
