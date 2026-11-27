import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import { NextRequest } from "next/server";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import EnglishPage from "@/app/english/page";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";
import { EnglishTeacherSheetPrintModal } from "@/components/english/EnglishTeacherSheetPrintModal";

function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

describe("English Ticket 03 — A4 Teacher Sheet Route with Card Anchors & Print/PDF", () => {
  describe("PrintableEnglishTeacherSheet", () => {
    it("renders all 12 Pilot Unit 1 cards in sequence with #<card-id> anchors, A4 margin rules, and full teacher_sheet metadata", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );
      const html = decodeHtmlEntities(rawHtml);

      expect(html).toContain("a4-sheet");
      expect(html).toContain("english-a4-sheet");
      expect(html).toContain(
        `data-english-teacher-sheet="${PILOT_UNIT_1.unit_id}"`
      );
      expect(html).toContain("@page english-teacher-sheet");
      expect(html).toContain("size: A4 portrait");
      expect(html).toContain("margin:");

      let lastIndex = -1;
      for (const card of PILOT_UNIT_1.cards) {
        const anchorAttr = `id="${card.card_id}"`;
        const idx = html.indexOf(anchorAttr);
        expect(idx).toBeGreaterThan(lastIndex);
        lastIndex = idx;

        expect(html).toContain(`href="#${card.card_id}"`);
        expect(html).toContain(`data-teacher-card-id="${card.card_id}"`);
        expect(html).toContain(card.teacher_sheet.ipa_american);
        expect(html).toContain(card.teacher_sheet.audio_ref);
        expect(html).toContain(card.teacher_sheet.tpr_and_props);
        expect(html).toContain(card.teacher_sheet.teaching_notes);
        expect(html).toContain(card.teacher_sheet.common_mistakes);
      }
    });
  });

  describe("Teacher Sheet Route & /english Hub Link", () => {
    it("renders /english/unit/L1-U1/teacher-sheet with all 12 anchors and print trigger, and links to it from /english", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));

      expect(routeHtml).toContain(`data-english-teacher-sheet="L1-U1"`);
      expect(routeHtml).toContain(`data-english-print-button="true"`);
      for (const card of PILOT_UNIT_1.cards) {
        expect(routeHtml).toContain(`id="${card.card_id}"`);
      }

      const hubHtml = renderToStaticMarkup(React.createElement(EnglishPage));
      expect(hubHtml).toContain(`href="/english/unit/L1-U1/teacher-sheet"`);
    });
  });

  describe("Print & PDF Integration", () => {
    it("serves wrapped A4 Teacher Sheet HTML from /api/english-print-html and returns 404 for unknown units", async () => {
      const req = new NextRequest(
        "http://localhost:3000/api/english-print-html?unit=L1-U1"
      );
      const res = await getEnglishPrintHtml(req);
      expect(res.status).toBe(200);
      const data = (await res.json()) as { html: string; title: string };

      expect(data.title).toContain("L1-U1");
      expect(data.title).toContain("Me & My World");
      expect(data.html).toContain("print-unit-sheet");
      expect(data.html).toContain(`data-english-teacher-sheet="L1-U1"`);
      for (const card of PILOT_UNIT_1.cards) {
        expect(data.html).toContain(`id="${card.card_id}"`);
      }

      const missingReq = new NextRequest(
        "http://localhost:3000/api/english-print-html?unit=UNKNOWN-99"
      );
      const missingRes = await getEnglishPrintHtml(missingReq);
      expect(missingRes.status).toBe(404);
    });

    it("renders EnglishTeacherSheetPrintModal using the shared PrintDialogShell", () => {
      const html = renderToStaticMarkup(
        React.createElement(EnglishTeacherSheetPrintModal, {
          isOpen: true,
          onClose: () => {},
          unit: PILOT_UNIT_1,
        })
      );

      expect(html).toContain('role="dialog"');
      expect(html).toContain('data-english-print-modal="true"');
      expect(html).toContain('data-english-print-confirm="true"');
      expect(html).toContain('data-english-print-share="true"');
      expect(html).toContain("L1-U1");
    });
  });
});
