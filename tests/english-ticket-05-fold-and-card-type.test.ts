import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import {
  PrintableEnglishFoldDeck,
  buildFoldAndCutA6Pages,
} from "@/components/english/PrintableEnglishCardDeck";
import { TeachingCardBackFace } from "@/components/english/TeachingCardFaces";
import type { EnglishCardType } from "@/domain/english-types";
import { EnglishTeacherSheetPrintModal } from "@/components/english/EnglishTeacherSheetPrintModal";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";
import EnglishUnitPage from "@/app/english/unit/[unitId]/page";

describe("English Ticket 05 — 2-up A6 Fold-and-Cut & Card-Type Ergonomics", () => {
  describe("Seam 1: 2-up A6 Fold-and-Cut Page Builder & Deck Renderer", () => {
    it("partitions 12 cards into 6 A4 sheets (2 cards per sheet) with Front left, Back right, fold/cut guides, and zero Arabic", () => {
      const pages = buildFoldAndCutA6Pages(PILOT_UNIT_1.cards);
      expect(pages).toHaveLength(6);

      expect(pages[0].sheetNumber).toBe(1);
      expect(pages[0].rows.map((c) => c?.card_id)).toEqual([
        "L1-U1-01",
        "L1-U1-02",
      ]);
      expect(pages[5].sheetNumber).toBe(6);
      expect(pages[5].rows.map((c) => c?.card_id)).toEqual([
        "L1-U1-11",
        "L1-U1-12",
      ]);

      const origin = "https://usus.example";
      const html = renderToStaticMarkup(
        React.createElement(PrintableEnglishFoldDeck, {
          unit: PILOT_UNIT_1,
          qrOrigin: origin,
        })
      );

      expect(html).toContain('data-fold-sheet="1"');
      expect(html).toContain('data-fold-sheet="6"');
      expect(html).toContain('data-fold-guide="true"');
      expect(html).toContain('data-cut-guide="true"');
      expect(html).toContain("105mm");
      expect(html).toContain("148mm");
      expect(html).toContain("size: A4 portrait");
      expect(html).not.toMatch(/[\u0600-\u06FF]/);

      for (const card of PILOT_UNIT_1.cards) {
        const expectedQr = `${origin}/english/unit/L1-U1/teacher-sheet?play=${card.card_id}#${card.card_id}`;
        expect(html).toContain(`data-qr-target="${expectedQr}"`);
      }
    });
  });

  describe("Seam 2: Print API & Print Modal Layout Contract", () => {
    it("serves 2-up fold-and-cut HTML from /api/english-print-html?layout=cards-2up-fold and exposes all 3 layouts in modal with cards-2up-fold default on /english", async () => {
      const req = new NextRequest(
        "https://usus.example/api/english-print-html?unit=L1-U1&layout=cards-2up-fold"
      );
      const res = await getEnglishPrintHtml(req);
      expect(res.status).toBe(200);

      const data = (await res.json()) as { html: string; title: string };
      expect(data.title).toContain("L1-U1");
      expect(data.title).toContain("2-up A6 Fold-and-Cut");
      expect(data.html).toContain('data-fold-sheet="1"');
      expect(data.html).toContain('data-fold-sheet="6"');
      expect(data.html).toContain('data-fold-guide="true"');
      expect(data.html).toContain('data-cut-guide="true"');

      const modalHtml = renderToStaticMarkup(
        React.createElement(EnglishTeacherSheetPrintModal, {
          isOpen: true,
          onClose: () => {},
          unit: PILOT_UNIT_1,
        })
      );

      expect(modalHtml).toContain('data-english-print-layout="cards-2up-fold"');
      expect(modalHtml).toContain('data-english-print-layout="cards-4up-a6"');
      expect(modalHtml).toContain('data-english-print-layout="teacher-sheet"');
      expect(modalHtml).toContain("١٢ بطاقة");
      expect(modalHtml).toContain("٦ صفحات وجه واحد للطي والقص");

      const unitPageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const unitHtml = renderToStaticMarkup(unitPageEl);
      expect(unitHtml).toContain("طباعة البطاقات (A6)");
    });
  });

  describe("Seam 3: Card-Type Desk Accent Seam", () => {
    it("renders a distinct color-coded accent strip and badge for each of the 5 card types on TeachingCardBackFace", () => {
      const cardTypes: EnglishCardType[] = [
        "vocabulary",
        "action_concept",
        "grammar_pattern",
        "situation",
        "conversation",
      ];
      const badgeStyles = new Set<string>();

      for (const cardType of cardTypes) {
        const sampleCard =
          PILOT_UNIT_1.cards.find((c) => c.card_type === cardType) ??
          PILOT_UNIT_1.cards[0];
        const html = renderToStaticMarkup(
          React.createElement(TeachingCardBackFace, {
            card: { ...sampleCard, card_type: cardType },
            unitId: PILOT_UNIT_1.unit_id,
          })
        );

        expect(html).toContain(`data-card-type-accent="${cardType}"`);
        const match = html.match(/data-card-type-badge="([^"]+)"/);
        expect(match?.[1]).toBeTruthy();
        badgeStyles.add(match![1]);
      }

      expect(badgeStyles.size).toBe(5);
    });
  });
});
