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
import EnglishUnitPage from "@/app/english/unit/[unitId]/page";
import { withHeadlessEdgePage } from "./helpers/english-browser";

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
    it("renders the 4-zone teaching card layout, support ladder, QR slot, and zero Arabic text across all 12 cards", () => {
      for (const card of PILOT_UNIT_1.cards) {
        const html = renderToStaticMarkup(
          React.createElement(TeachingCardBackFace, { card })
        );

        expect(html).toContain(`data-card-face="back"`);
        expect(html).toContain(card.card_id.replace(/-/g, " · "));

        if (card.card_type === "grammar_pattern") {
          expect(html).toContain("TODAY&#x27;S PATTERNS");
        } else {
          expect(html).toContain("TODAY&#x27;S WORDS");
          for (const word of card.back.target_vocabulary) {
            expect(html).toContain(word);
          }
        }

        expect(html).toContain("SAY IT");
        expect(html).toContain("LET&#x27;S PLAY");
        expect(html).toContain("GROW THE LANGUAGE");
        expect(html).toContain("① GESTURE");
        expect(html).toContain("② WORD");
        expect(html).toContain("③ PHRASE");
        expect(html).toContain("Teacher Sheet &amp; Audio");
        expect(html).toContain('data-response-cues="true"');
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
      expect(backHtml).toContain("TODAY&#x27;S WORDS");
    });

    it("renders all 12 Pilot Unit 1 double-sided Teaching Cards inside /english/unit/L1-U1 with Front/Back controls", async () => {
      const pageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const html = renderToStaticMarkup(pageEl);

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

    it("renders all 12 TeachingCardBackFace cards at 3-column browser grid width without clipping any content", async () => {
      const backsHtml = PILOT_UNIT_1.cards
        .map((card) =>
          renderToStaticMarkup(
            React.createElement(
              "div",
              { style: { width: "296px" } },
              React.createElement(TeachingCardBackFace, {
                card,
                unitId: PILOT_UNIT_1.unit_id,
              })
            )
          )
        )
        .join("\n");

      const clippingReport = await withHeadlessEdgePage(
        { width: 1280, height: 900 },
        async (page, compiledCss) => {
          await page.setContent(
            `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8" /><style>${compiledCss}</style></head><body><div class="grid grid-cols-3 gap-5 p-6">${backsHtml}</div></body></html>`,
            { waitUntil: "load" }
          );

          return page.evaluate(() => {
            return Array.from(
              document.querySelectorAll<HTMLElement>('[data-card-face="back"]')
            ).map((cardEl) => ({
              cardId: cardEl.getAttribute("data-card-id"),
              clientHeight: cardEl.clientHeight,
              scrollHeight: cardEl.scrollHeight,
              clippedPx: Math.max(0, cardEl.scrollHeight - cardEl.clientHeight),
            }));
          });
        }
      );

      expect(clippingReport).toHaveLength(12);
      const expectedA6Height = Math.round(296 * (148 / 105));
      for (const item of clippingReport) {
        expect(
          item.clippedPx,
          `Card ${item.cardId} clipped ${item.clippedPx}px on screen (${item.scrollHeight} > ${item.clientHeight})`
        ).toBe(0);
        expect(
          item.scrollHeight,
          `Card ${item.cardId} overflowed A6 aspect ratio height (${item.scrollHeight}px > ${expectedA6Height + 2}px)`
        ).toBeLessThanOrEqual(expectedA6Height + 2);
      }
    }, 60_000);
  });
});
