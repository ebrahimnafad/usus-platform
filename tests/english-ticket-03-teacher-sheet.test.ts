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

function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ""));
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
        expect(html).not.toContain(card.teacher_sheet.audio_ref);
        expect(html).not.toContain(".mp3");

        const plainText = stripHtmlTags(rawHtml);
        expect(plainText).toContain(card.teacher_sheet.tpr_and_props);
        expect(plainText).toContain(card.teacher_sheet.teaching_notes);
        expect(plainText).toContain(card.teacher_sheet.common_mistakes);
      }
    });

    it("renders scannable 48x48 audio QR SVGs with quiet zones for the Unit header and each card using qrOrigin", () => {
      const origin = "https://usus.example.com";
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
          qrOrigin: origin,
        })
      );
      const html = decodeHtmlEntities(rawHtml);

      // Unit-level audio QR in Page-1 header
      const firstCardId = PILOT_UNIT_1.cards[0].card_id;
      const unitQrUrl = `${origin}/english/unit/${PILOT_UNIT_1.unit_id}/teacher-sheet?play=${firstCardId}#${firstCardId}`;
      expect(html).toContain(`data-unit-audio-qr="${PILOT_UNIT_1.unit_id}"`);
      expect(html).toContain(`data-qr-target="${unitQrUrl}"`);

      // Per-card scannable 48x48 QR SVGs with quiet zone (<rect> + <path>)
      for (const card of PILOT_UNIT_1.cards) {
        const cardQrUrl = `${origin}/english/unit/${PILOT_UNIT_1.unit_id}/teacher-sheet?play=${card.card_id}#${card.card_id}`;
        expect(html).toContain(`data-card-audio-qr="${card.card_id}"`);
        expect(html).toContain(`data-qr-target="${cardQrUrl}"`);
      }

      const qrSvgs =
        html.match(/<svg[^>]*width="48"[^>]*height="48"[^>]*>/g) ?? [];
      expect(qrSvgs.length).toBe(PILOT_UNIT_1.cards.length + 1);
      expect(html).toContain('shape-rendering="crispEdges"');
      expect(html).not.toContain(".mp3");
    });

    it("renders with RTL dir='rtl' lang='ar', warm-paper (#FFFDF6) A4 canvas, charcoal ink (#24292F), and bidi-isolated English/IPA runs", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );

      expect(rawHtml).toMatch(
        /data-english-teacher-sheet="L1-U1"[^>]*dir="rtl"|dir="rtl"[^>]*data-english-teacher-sheet="L1-U1"/
      );
      expect(rawHtml).toMatch(
        /data-english-teacher-sheet="L1-U1"[^>]*lang="ar"|lang="ar"[^>]*data-english-teacher-sheet="L1-U1"/
      );
      expect(rawHtml.toUpperCase()).toContain("#FFFDF6");
      expect(rawHtml.toUpperCase()).toContain("#24292F");

      // Inline English & /IPA/ runs in Arabic guidance must be isolated in dir="ltr" spans
      const decodedHtml = decodeHtmlEntities(rawHtml);
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>'an apple'<\/span>/
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>\/ənˈæpəl\/<\/span>/
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>\/t̬\/<\/span>/
      );
    });

    it("paginates 12-card Pilot Unit 1 into 4 balanced A4 pages (01-02, 03-06, 07-10, 11-12) with running headers/footers and break-inside-avoid", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
        })
      );

      const pageMatches = [
        ...rawHtml.matchAll(/data-teacher-sheet-page="(\d+)"/g),
      ].map((m) => Number(m[1]));
      expect(pageMatches).toEqual([1, 2, 3, 4]);

      // Split by page markers to verify card distribution per page
      const pageChunks = rawHtml
        .split(/data-teacher-sheet-page="\d+"/)
        .slice(1);
      expect(pageChunks).toHaveLength(4);

      const getCardIds = (chunk: string) =>
        [...chunk.matchAll(/data-teacher-card-id="(L1-U1-\d+)"/g)].map(
          (m) => m[1]
        );

      expect(getCardIds(pageChunks[0])).toEqual(["L1-U1-01", "L1-U1-02"]);
      expect(getCardIds(pageChunks[1])).toEqual([
        "L1-U1-03",
        "L1-U1-04",
        "L1-U1-05",
        "L1-U1-06",
      ]);
      expect(getCardIds(pageChunks[2])).toEqual([
        "L1-U1-07",
        "L1-U1-08",
        "L1-U1-09",
        "L1-U1-10",
      ]);
      expect(getCardIds(pageChunks[3])).toEqual(["L1-U1-11", "L1-U1-12"]);

      // Page 1 has pacing; Pages 2-4 have running headers; all cards have break-inside-avoid and no overflow-hidden clipping
      expect(pageChunks[0]).toContain('data-unit-pacing="true"');
      expect(pageChunks[1]).toContain(
        'data-teacher-sheet-running-header="true"'
      );
      expect(pageChunks[2]).toContain(
        'data-teacher-sheet-running-header="true"'
      );
      expect(pageChunks[3]).toContain(
        'data-teacher-sheet-running-header="true"'
      );
      expect(rawHtml).toContain("break-inside-avoid");
      expect(rawHtml).not.toMatch(
        /data-teacher-card-id="[^"]+"[^>]*overflow-hidden/
      );
    });

    it("renders each card with a 3:4 thumbnail (falling back to full WebP or inline SVG), elevated TPR & Props strip with prop_tag_ar, and 2-column RTL pedagogy block", () => {
      const thumbMap = {
        "L1-U1-01": "/images/english/thumbs/L1-U1-01.webp",
        "L1-U1-02": "/images/english/L1-U1-02.webp",
      };
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
          cardThumbMap: thumbMap,
        })
      );
      const html = decodeHtmlEntities(rawHtml);
      const plainText = stripHtmlTags(rawHtml);

      for (const card of PILOT_UNIT_1.cards) {
        expect(html).toContain(`data-card-thumb="${card.card_id}"`);
        expect(html).toContain(`data-tpr-strip="${card.card_id}"`);
        expect(plainText).toContain(card.teacher_sheet.prop_tag_ar!);
      }

      // 3-step thumbnail fallback chain: thumb WebP -> full WebP -> inline SVG
      expect(html).toContain('src="/images/english/thumbs/L1-U1-01.webp"');
      expect(html).toContain('src="/images/english/L1-U1-02.webp"');
      const card3Chunk = html.slice(
        html.indexOf('data-card-thumb="L1-U1-03"'),
        html.indexOf('data-tpr-strip="L1-U1-03"')
      );
      expect(card3Chunk).toContain("<svg");
      expect(card3Chunk).not.toContain("<img");

      // Unified 2-column RTL pedagogy block: كيف تُقدّمينها؟ (right) before تجنّبي (left)
      const firstCardIdx = html.indexOf('data-teacher-card-id="L1-U1-01"');
      const tprIdx = html.indexOf('data-tpr-strip="L1-U1-01"', firstCardIdx);
      const notesIdx = html.indexOf("كيف تُقدّمينها؟", firstCardIdx);
      const mistakesIdx = html.indexOf("تجنّبي", firstCardIdx);
      expect(tprIdx).toBeGreaterThan(firstCardIdx);
      expect(notesIdx).toBeGreaterThan(tprIdx);
      expect(mistakesIdx).toBeGreaterThan(notesIdx);
    });

    it("supports dashboardOnly mode rendering only Page 1 (Unit Dashboard & Prop Box) while omitting Pages 2–4", () => {
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
          dashboardOnly: true,
        })
      );

      const pageMatches = [
        ...rawHtml.matchAll(/data-teacher-sheet-page="(\d+)"/g),
      ].map((m) => Number(m[1]));
      expect(pageMatches).toEqual([1]);
      expect(rawHtml).toContain('data-unit-pacing="true"');
      expect(rawHtml).toContain('data-unit-prop-box="true"');
      expect(rawHtml).toContain('data-teacher-card-id="L1-U1-01"');
      expect(rawHtml).not.toContain('data-teacher-card-id="L1-U1-03"');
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
      expect(data.html).toContain(
        `data-qr-target="http://localhost:3000/english/unit/L1-U1/teacher-sheet?play=L1-U1-01#L1-U1-01"`
      );
      expect(data.html).not.toContain(".mp3");
      const printPageMatches = [
        ...data.html.matchAll(/data-teacher-sheet-page="(\d+)"/g),
      ].map((m) => Number(m[1]));
      expect(printPageMatches).toEqual([1, 2, 3, 4]);
      for (const card of PILOT_UNIT_1.cards) {
        expect(data.html).toContain(`id="${card.card_id}"`);
        expect(data.html).toContain(`data-card-audio-qr="${card.card_id}"`);
      }

      const missingReq = new NextRequest(
        "http://localhost:3000/api/english-print-html?unit=UNKNOWN-99"
      );
      const missingRes = await getEnglishPrintHtml(missingReq);
      expect(missingRes.status).toBe(404);
    });

    it("honors mode=dashboard on /english/unit/L1-U1/teacher-sheet and /api/english-print-html", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
        searchParams: Promise.resolve({ mode: "dashboard" }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));
      const routePages = [
        ...routeHtml.matchAll(/data-teacher-sheet-page="(\d+)"/g),
      ].map((m) => Number(m[1]));
      expect(routePages).toEqual([1]);
      expect(routeHtml).toContain('data-unit-prop-box="true"');

      const req = new NextRequest(
        "http://localhost:3000/api/english-print-html?unit=L1-U1&layout=teacher-sheet&mode=dashboard"
      );
      const res = await getEnglishPrintHtml(req);
      expect(res.status).toBe(200);
      const data = (await res.json()) as { html: string; title: string };
      const apiPages = [
        ...data.html.matchAll(/data-teacher-sheet-page="(\d+)"/g),
      ].map((m) => Number(m[1]));
      expect(apiPages).toEqual([1]);
      expect(data.html).toContain('data-unit-prop-box="true"');
    });

    it("renders EnglishTeacherSheetPrintModal using the shared PrintDialogShell", () => {
      const html = renderToStaticMarkup(
        React.createElement(EnglishTeacherSheetPrintModal, {
          isOpen: true,
          onClose: () => {},
          unit: PILOT_UNIT_1,
          defaultLayout: "teacher-sheet",
        })
      );

      expect(html).toContain('role="dialog"');
      expect(html).toContain('data-english-print-modal="true"');
      expect(html).toContain('data-english-print-confirm="true"');
      expect(html).toContain('data-english-print-share="true"');
      expect(html).toContain('data-english-print-sheet-mode="full"');
      expect(html).toContain('data-english-print-sheet-mode="dashboard"');
      expect(html).toContain("L1-U1");
    });

    it("renders the Page 1 only (Unit Dashboard) view toggle in the Teacher Sheet toolbar", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));

      expect(routeHtml).toContain('data-teacher-sheet-mode-toggle="full"');
      expect(routeHtml).toContain('data-teacher-sheet-mode-toggle="dashboard"');
      expect(routeHtml).toContain("صفحة ١ فقط (لوحة الوحدة)");
    });
  });
});
