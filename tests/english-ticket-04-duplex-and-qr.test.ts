import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import { buildEnglishTeacherSheetQrUrl } from "@/lib/qr";
import { TeachingCardBackFace } from "@/components/english/TeachingCardView";
import {
  PrintableEnglishCardDeck,
  buildDuplexA6Pages,
} from "@/components/english/PrintableEnglishCardDeck";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { EnglishTeacherSheetPrintModal } from "@/components/english/EnglishTeacherSheetPrintModal";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";
import EnglishUnitPage from "@/app/english/unit/[unitId]/page";

describe("English Ticket 04 — 4-up A6 Duplex Print Layout & Live QR Wiring", () => {
  describe("Live QR URL Wiring", () => {
    it("builds a Teacher Sheet URL with #<card-id> anchor and wires TeachingCardBackFace to it", () => {
      const card = PILOT_UNIT_1.cards[0];
      const expectedUrl =
        "https://usus.example/english/unit/L1-U1/teacher-sheet#L1-U1-01";

      expect(
        buildEnglishTeacherSheetQrUrl({
          origin: "https://usus.example",
          unitId: PILOT_UNIT_1.unit_id,
          cardId: card.card_id,
        })
      ).toBe(expectedUrl);

      expect(
        buildEnglishTeacherSheetQrUrl({
          unitId: PILOT_UNIT_1.unit_id,
          cardId: card.card_id,
        })
      ).toBe("/english/unit/L1-U1/teacher-sheet#L1-U1-01");

      const expectedCardBackQrUrl =
        "https://usus.example/english/unit/L1-U1/teacher-sheet?play=L1-U1-01#L1-U1-01";

      expect(
        buildEnglishTeacherSheetQrUrl({
          origin: "https://usus.example",
          unitId: PILOT_UNIT_1.unit_id,
          cardId: card.card_id,
          play: true,
        })
      ).toBe(expectedCardBackQrUrl);

      const html = renderToStaticMarkup(
        React.createElement(TeachingCardBackFace, {
          card,
          unitId: PILOT_UNIT_1.unit_id,
          qrOrigin: "https://usus.example",
        })
      );

      expect(html).toContain(`data-qr-target="${expectedCardBackQrUrl}"`);
    });
  });

  describe("4-up A6 Duplex Print Layout", () => {
    it("produces 3 front A4 pages + 3 mirrored back A4 pages with 105mm × 148mm A6 cells and live QR anchors", () => {
      const pages = buildDuplexA6Pages(PILOT_UNIT_1.cards);
      expect(pages).toHaveLength(6);

      // Interleaved Front / Back sheets for duplex printing
      expect(pages.map((p) => `${p.sheetNumber}-${p.side}`)).toEqual([
        "1-front",
        "1-back",
        "2-front",
        "2-back",
        "3-front",
        "3-back",
      ]);

      // Sheet 1 front vs mirrored back column pairing
      expect(pages[0].slots.map((c) => c?.card_id)).toEqual([
        "L1-U1-01",
        "L1-U1-02",
        "L1-U1-03",
        "L1-U1-04",
      ]);
      expect(pages[1].slots.map((c) => c?.card_id)).toEqual([
        "L1-U1-02",
        "L1-U1-01",
        "L1-U1-04",
        "L1-U1-03",
      ]);

      // Sheet 2 & Sheet 3 mirrored pairing
      expect(pages[3].slots.map((c) => c?.card_id)).toEqual([
        "L1-U1-06",
        "L1-U1-05",
        "L1-U1-08",
        "L1-U1-07",
      ]);
      expect(pages[5].slots.map((c) => c?.card_id)).toEqual([
        "L1-U1-10",
        "L1-U1-09",
        "L1-U1-12",
        "L1-U1-11",
      ]);

      const origin = "https://usus.example";
      const html = renderToStaticMarkup(
        React.createElement(PrintableEnglishCardDeck, {
          unit: PILOT_UNIT_1,
          qrOrigin: origin,
        })
      );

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

  describe("Shared Print/PDF Modal, API Route & /english Integration", () => {
    it("serves 4-up A6 duplex deck HTML from /api/english-print-html?layout=cards-4up-a6 and resolves QR anchors to Teacher Sheet", async () => {
      const req = new NextRequest(
        "https://usus.example/api/english-print-html?unit=L1-U1&layout=cards-4up-a6"
      );
      const res = await getEnglishPrintHtml(req);
      expect(res.status).toBe(200);

      const data = (await res.json()) as { html: string; title: string };
      expect(data.title).toContain("L1-U1");
      expect(data.title).toContain("4-up A6");
      expect(data.html).toContain("print-unit-sheet");
      expect(data.html).toContain('data-duplex-sheet="1"');
      expect(data.html).toContain('data-duplex-sheet="2"');
      expect(data.html).toContain('data-duplex-sheet="3"');
      expect(data.html).toContain('data-duplex-side="front"');
      expect(data.html).toContain('data-duplex-side="back"');

      const teacherSheetHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );

      for (const card of PILOT_UNIT_1.cards) {
        const expectedQr = `https://usus.example/english/unit/L1-U1/teacher-sheet?play=${card.card_id}#${card.card_id}`;
        expect(data.html).toContain(`data-qr-target="${expectedQr}"`);
        const anchorFragment = expectedQr.split("#")[1];
        expect(teacherSheetHtml).toContain(`id="${anchorFragment}"`);
      }
    });

    it("renders layout selector in EnglishTeacherSheetPrintModal and launch button on /english/unit/L1-U1", async () => {
      const modalHtml = renderToStaticMarkup(
        React.createElement(EnglishTeacherSheetPrintModal, {
          isOpen: true,
          onClose: () => {},
          unit: PILOT_UNIT_1,
          defaultLayout: "cards-4up-a6",
        })
      );

      expect(modalHtml).toContain('data-english-print-modal="true"');
      expect(modalHtml).toContain('data-english-print-layout="cards-4up-a6"');
      expect(modalHtml).toContain('data-english-print-layout="teacher-sheet"');

      const unitPageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const unitHtml = renderToStaticMarkup(unitPageEl);
      expect(unitHtml).toContain('data-english-print-button="true"');
      expect(unitHtml).toContain('data-unit-id="L1-U1"');
    });
  });
});
