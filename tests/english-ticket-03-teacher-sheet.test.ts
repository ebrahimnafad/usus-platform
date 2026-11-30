import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import { NextRequest } from "next/server";
import {
  PrintableEnglishTeacherSheet,
  paginateTeacherSheetCards,
} from "@/components/english/PrintableEnglishTeacherSheet";
import { BidiText, segmentBidiText } from "@/components/english/bidi-text";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import EnglishUnitPage from "@/app/english/unit/[unitId]/page";
import EnglishLevelPage from "@/app/english/level/[levelId]/page";
import EnglishPage from "@/app/english/page";
import { GET as getEnglishPrintHtml } from "@/app/api/english-print-html/route";
import { EnglishTeacherSheetPrintModal } from "@/components/english/EnglishTeacherSheetPrintModal";
import { computeSmartPageSlices } from "@/lib/print-html-iframe";
import { withHeadlessEdgePage } from "./helpers/english-browser";
import { decodeHtmlEntities, stripHtmlTags } from "./helpers/html";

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

      const plainText = stripHtmlTags(rawHtml);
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

        expect(plainText).toContain(card.teacher_sheet.tpr_and_props);
        expect(plainText).toContain(card.teacher_sheet.teaching_notes);
        expect(plainText).toContain(card.teacher_sheet.common_mistakes);
      }
    });

    it("renders scannable 48x48 audio QR SVGs with quiet zones for each card using qrOrigin", () => {
      const origin = "https://usus.example.com";
      const rawHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishTeacherSheet, {
          unit: PILOT_UNIT_1,
          qrOrigin: origin,
        })
      );
      const html = decodeHtmlEntities(rawHtml);

      expect(html).not.toContain("data-unit-audio-qr");

      // Per-card scannable 48x48 QR SVGs with quiet zone (<rect> + <path>)
      for (const card of PILOT_UNIT_1.cards) {
        const cardQrUrl = `${origin}/english/unit/${PILOT_UNIT_1.unit_id}/teacher-sheet?play=${card.card_id}#${card.card_id}`;
        expect(html).toContain(`data-card-audio-qr="${card.card_id}"`);
        expect(html).toContain(`data-qr-target="${cardQrUrl}"`);
      }

      const qrSvgs =
        html.match(/<svg[^>]*width="48"[^>]*height="48"[^>]*>/g) ?? [];
      expect(qrSvgs.length).toBe(PILOT_UNIT_1.cards.length);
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
      expect(rawHtml).toContain("english-a4-sheet");
      expect(rawHtml).toContain("var(--english-paper)");
      expect(rawHtml).toContain("var(--english-ink)");
      expect(rawHtml.toUpperCase()).not.toContain("#FFFDF6");
      expect(rawHtml.toUpperCase()).not.toContain("#24292F");

      const globalsCss = fs.readFileSync(
        path.join(process.cwd(), "src", "app", "globals.css"),
        "utf-8"
      );
      expect(globalsCss).toMatch(/--english-paper:\s*#fffdf6/i);
      expect(globalsCss).toMatch(/--english-ink:\s*#24292f/i);

      // Inline English & /IPA/ runs in Arabic guidance must be isolated in dir="ltr" spans,
      // with adjacent 'phrase' (/IPA/) and parenthesized English grouped cohesively
      const decodedHtml = decodeHtmlEntities(rawHtml);
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>'an apple' \(\/ənˈæpəl\/\)<\/span>/
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>'stand_up' \(\/stændʌp\/\)<\/span>\./
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>\(look \/ point\)<\/span>/
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>\(It is a\.\.\. \/ This is my\.\.\.\)<\/span>\./
      );
      expect(decodedHtml).toMatch(
        /<span[^>]*dir="ltr"[^>]*style="[^"]*unicode-bidi:\s*isolate[^"]*"[^>]*>\/t̬\/<\/span>/
      );

      // Every dir="ltr" element in PrintableEnglishTeacherSheet must use unicode-bidi: isolate
      const ltrTagMatches =
        decodedHtml.match(/<[a-z0-9]+\b[^>]*\bdir="ltr"[^>]*>/gi) ?? [];
      expect(ltrTagMatches.length).toBeGreaterThan(0);
      for (const tag of ltrTagMatches) {
        expect(tag).toMatch(/unicode-bidi:\s*isolate/);
      }
    });

    it("deterministically segments and isolates mixed Arabic, English phrases, IPA, identifiers, and URLs across repeated calls", () => {
      const mixed =
        "راجعي البطاقة L1-U1-01 وعبارة 'an apple' مع النطق /ənˈæpəl/ عبر https://usus.example/english/unit/L1-U1#L1-U1-01 ثم كرّري sit down / stand up.";

      const expectedSegments = [
        { text: "راجعي البطاقة ", isLtr: false },
        { text: "L1-U1-01", isLtr: true },
        { text: " وعبارة ", isLtr: false },
        { text: "'an apple'", isLtr: true },
        { text: " مع النطق ", isLtr: false },
        { text: "/ənˈæpəl/", isLtr: true },
        { text: " عبر ", isLtr: false },
        {
          text: "https://usus.example/english/unit/L1-U1#L1-U1-01",
          isLtr: true,
        },
        { text: " ثم كرّري ", isLtr: false },
        { text: "sit down / stand up", isLtr: true },
        { text: ".", isLtr: false },
      ];

      expect(segmentBidiText(mixed)).toEqual(expectedSegments);
      // Interleave with pure Arabic and empty strings to verify zero shared state across calls
      expect(segmentBidiText("نص عربي خالص بدون إنجليزية.")).toEqual([
        { text: "نص عربي خالص بدون إنجليزية.", isLtr: false },
      ]);
      expect(segmentBidiText("")).toEqual([]);
      expect(segmentBidiText(mixed)).toEqual(expectedSegments);

      const expectedHtml =
        'راجعي البطاقة <span dir="ltr" style="unicode-bidi:isolate">L1-U1-01</span>' +
        ' وعبارة <span dir="ltr" style="unicode-bidi:isolate">&#x27;an apple&#x27;</span>' +
        ' مع النطق <span dir="ltr" style="unicode-bidi:isolate">/ənˈæpəl/</span>' +
        ' عبر <span dir="ltr" style="unicode-bidi:isolate">https://usus.example/english/unit/L1-U1#L1-U1-01</span>' +
        ' ثم كرّري <span dir="ltr" style="unicode-bidi:isolate">sit down / stand up</span>.';

      for (let i = 0; i < 3; i += 1) {
        expect(
          renderToStaticMarkup(React.createElement(BidiText, { text: mixed }))
        ).toBe(expectedHtml);
      }
    });

    it("cohesively isolates adjacent 'phrase' (/IPA/) runs, parenthesized Latin expressions, mixed Arabic/English punctuation, and standalone English", () => {
      // 1. Adjacent 'stand_up' (/stændʌp/) with trailing Arabic sentence period
      const standUpNote =
        "احرصي على الوصل الطبيعي بين الكلمتين: 'stand_up' (/stændʌp/).";
      expect(segmentBidiText(standUpNote)).toEqual([
        {
          text: "احرصي على الوصل الطبيعي بين الكلمتين: ",
          isLtr: false,
        },
        { text: "'stand_up' (/stændʌp/)", isLtr: true },
        { text: ".", isLtr: false },
      ]);
      expect(
        decodeHtmlEntities(
          renderToStaticMarkup(
            React.createElement(BidiText, { text: standUpNote })
          )
        )
      ).toBe(
        'احرصي على الوصل الطبيعي بين الكلمتين: <span dir="ltr" style="unicode-bidi:isolate">\'stand_up\' (/stændʌp/)</span>.'
      );

      // 2. Adjacent 'an apple' (/ənˈæpəl/) followed by Arabic and a/an
      const anAppleNote =
        "أبرزي الوصل الصوتي الطبيعي في عبارة 'an apple' (/ənˈæpəl/) دون أي شرح لقاعدة a/an.";
      expect(segmentBidiText(anAppleNote)).toEqual([
        {
          text: "أبرزي الوصل الصوتي الطبيعي في عبارة ",
          isLtr: false,
        },
        { text: "'an apple' (/ənˈæpəl/)", isLtr: true },
        { text: " دون أي شرح لقاعدة ", isLtr: false },
        { text: "a/an", isLtr: true },
        { text: ".", isLtr: false },
      ]);

      // 3. Parenthesized Latin expressions: (look / point) and (It is a... / This is my...)
      const lookPointFocus =
        "تقديم apple وwater مع مهارة النظر والإشارة (look / point) عبر الاستجابة الحركية.";
      expect(segmentBidiText(lookPointFocus)).toEqual([
        { text: "تقديم ", isLtr: false },
        { text: "apple", isLtr: true },
        { text: " و", isLtr: false },
        { text: "water", isLtr: true },
        { text: " مع مهارة النظر والإشارة ", isLtr: false },
        { text: "(look / point)", isLtr: true },
        { text: " عبر الاستجابة الحركية.", isLtr: false },
      ]);

      const patternFocus =
        "ربط ball وbook بصفة الحجم (big / small) وبنمط الجملة (It is a... / This is my...).";
      expect(segmentBidiText(patternFocus)).toEqual([
        { text: "ربط ", isLtr: false },
        { text: "ball", isLtr: true },
        { text: " و", isLtr: false },
        { text: "book", isLtr: true },
        { text: " بصفة الحجم ", isLtr: false },
        { text: "(big / small)", isLtr: true },
        { text: " وبنمط الجملة ", isLtr: false },
        { text: "(It is a... / This is my...)", isLtr: true },
        { text: ".", isLtr: false },
      ]);

      // 4. Parenthesized Arabic containing inline English/IPA keeps outer parens in Arabic RTL
      const arabicParensWithEnglish =
        "اربطي اسم 'ball' بالحركة ('bounce' و'roll') لتثبيت المعنى.";
      expect(segmentBidiText(arabicParensWithEnglish)).toEqual([
        { text: "اربطي اسم ", isLtr: false },
        { text: "'ball'", isLtr: true },
        { text: " بالحركة (", isLtr: false },
        { text: "'bounce'", isLtr: true },
        { text: " و", isLtr: false },
        { text: "'roll'", isLtr: true },
        { text: ") لتثبيت المعنى.", isLtr: false },
      ]);

      // 5. Standalone English-only content keeps trailing sentence punctuation inside the LTR unit
      const standaloneEnglish = "What is it? It is a red apple.";
      expect(segmentBidiText(standaloneEnglish)).toEqual([
        { text: "What is it? It is a red apple.", isLtr: true },
      ]);
      expect(
        renderToStaticMarkup(
          React.createElement(BidiText, { text: standaloneEnglish })
        )
      ).toBe(
        '<span dir="ltr" style="unicode-bidi:isolate">What is it? It is a red apple.</span>'
      );
    });

    it("paginates 12-card Pilot Unit 1 into 4 balanced A4 pages (Page 1 overview with 0 cards, Pages 2-4 with 01-04, 05-08, 09-12) and scales in multiples of 4", () => {
      const paginated = paginateTeacherSheetCards(PILOT_UNIT_1.cards);
      expect(
        paginated.map((p) => ({
          pageNumber: p.pageNumber,
          cardIds: p.cards.map((c) => c.card.card_id),
        }))
      ).toEqual([
        { pageNumber: 1, cardIds: [] },
        {
          pageNumber: 2,
          cardIds: ["L1-U1-01", "L1-U1-02", "L1-U1-03", "L1-U1-04"],
        },
        {
          pageNumber: 3,
          cardIds: ["L1-U1-05", "L1-U1-06", "L1-U1-07", "L1-U1-08"],
        },
        {
          pageNumber: 4,
          cardIds: ["L1-U1-09", "L1-U1-10", "L1-U1-11", "L1-U1-12"],
        },
      ]);

      // Scaling check: 16 cards -> 1 overview page + 4 card pages = 5 pages
      const sixteenCards = [
        ...PILOT_UNIT_1.cards,
        ...PILOT_UNIT_1.cards.slice(0, 4),
      ];
      const scaled = paginateTeacherSheetCards(sixteenCards);
      expect(scaled).toHaveLength(5);
      expect(scaled[0].cards).toHaveLength(0);
      expect(scaled.slice(1).every((p) => p.cards.length === 4)).toBe(true);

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

      expect(getCardIds(pageChunks[0])).toEqual([]);
      expect(getCardIds(pageChunks[1])).toEqual([
        "L1-U1-01",
        "L1-U1-02",
        "L1-U1-03",
        "L1-U1-04",
      ]);
      expect(getCardIds(pageChunks[2])).toEqual([
        "L1-U1-05",
        "L1-U1-06",
        "L1-U1-07",
        "L1-U1-08",
      ]);
      expect(getCardIds(pageChunks[3])).toEqual([
        "L1-U1-09",
        "L1-U1-10",
        "L1-U1-11",
        "L1-U1-12",
      ]);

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
  });

  describe("Teacher Sheet Route & /english Hub Link", () => {
    it("renders /english/unit/L1-U1/teacher-sheet with all 12 anchors and print trigger, and links through /english -> /english/level/L1 -> /english/unit/L1-U1", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));

      expect(routeHtml).toContain(`data-english-teacher-sheet="L1-U1"`);
      expect(routeHtml).toContain(`data-english-print-button="true"`);
      for (const card of PILOT_UNIT_1.cards) {
        expect(routeHtml).toContain(`id="${card.card_id}"`);
        // Interactive route shows audio player on screen and hides QR badge until print
        expect(routeHtml).toContain(
          `data-teacher-audio-player="${card.card_id}"`
        );
        const qrTagMatch = routeHtml.match(
          new RegExp(`<a[^>]*data-card-audio-qr="${card.card_id}"[^>]*>`)
        );
        expect(qrTagMatch).not.toBeNull();
        expect(qrTagMatch![0]).toContain("hidden print:flex");
      }

      const hubHtml = renderToStaticMarkup(React.createElement(EnglishPage));
      expect(hubHtml).toContain(`href="/english/level/L1"`);

      const levelPageEl = await EnglishLevelPage({
        params: Promise.resolve({ levelId: "L1" }),
      });
      const levelHtml = renderToStaticMarkup(levelPageEl);
      expect(levelHtml).toContain(`href="/english/unit/L1-U1"`);

      const unitPageEl = await EnglishUnitPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const unitHtml = renderToStaticMarkup(unitPageEl);
      expect(unitHtml).toContain(`href="/english/unit/L1-U1/teacher-sheet"`);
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
        const printQrTagMatch = data.html.match(
          new RegExp(`<a[^>]*data-card-audio-qr="${card.card_id}"[^>]*>`)
        );
        expect(printQrTagMatch).not.toBeNull();
        expect(printQrTagMatch![0]).toContain("flex");
        expect(printQrTagMatch![0]).not.toContain("hidden");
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
          defaultLayout: "teacher-sheet",
        })
      );

      expect(html).toContain('role="dialog"');
      expect(html).toContain('data-english-print-modal="true"');
      expect(html).toContain('data-english-print-confirm="true"');
      expect(html).toContain('data-english-print-share="true"');
      expect(html).toMatch(
        /data-english-print-color="color"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*data-english-print-color="color"/
      );
      expect(html).toMatch(
        /data-english-print-color="bw"[^>]*aria-pressed="false"|aria-pressed="false"[^>]*data-english-print-color="bw"/
      );
      expect(html).toContain("الدليل الكامل");
      expect(html).toContain("L1-U1");
    });

    it("prints and slices L1-U1 and L1-U5 Teacher Sheets into exactly 4 A4 pages (never 5 or 7) in headless Edge and computeSmartPageSlices", async () => {
      const { countPdfPages, PDF_OPTS } =
        await import("../scripts/lib/print-measure.mjs");

      for (const unitId of ["L1-U1", "L1-U5"]) {
        const apiReq = new NextRequest(
          `http://localhost:3000/api/english-print-html?unit=${unitId}&layout=teacher-sheet`
        );
        const apiRes = await getEnglishPrintHtml(apiReq);
        const { html } = (await apiRes.json()) as {
          html: string;
          title: string;
        };

        await withHeadlessEdgePage(
          { width: 794, height: 1123 },
          async (page, compiledCss) => {
            const fullDoc = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8" /><style>html,body{margin:0;padding:0;background:#fff;}${compiledCss}</style></head><body>${html}</body></html>`;
            await page.setContent(fullDoc, { waitUntil: "load" });

            // 1. Verify offscreen PDF capture geometry (718px width, 1039px A4 slice budget)
            const sheetMeasurements = await page.evaluate(() => {
              const sheets = Array.from(
                document.querySelectorAll<HTMLElement>(
                  "[data-teacher-sheet-page]"
                )
              );
              return sheets.map((sheet) => {
                sheet.style.width = "718px";
                sheet.style.minHeight = "0";
                sheet.style.padding = "0";
                sheet.style.margin = "0";
                sheet.style.border = "0";
                const rect = sheet.getBoundingClientRect();
                const blocks = Array.from(
                  sheet.querySelectorAll<HTMLElement>(
                    ".break-inside-avoid, header, footer"
                  )
                ).map((el) => {
                  const r = el.getBoundingClientRect();
                  return {
                    top: (r.top - rect.top) * 2,
                    bottom: (r.bottom - rect.top) * 2,
                  };
                });
                return {
                  page: Number(sheet.getAttribute("data-teacher-sheet-page")),
                  heightPx: Math.round(rect.height),
                  canvasWidth: Math.round(rect.width * 2),
                  canvasHeight: Math.round(rect.height * 2),
                  blocks,
                };
              });
            });

            expect(sheetMeasurements).toHaveLength(4);
            const contentRatio = 275 / 190;
            for (const m of sheetMeasurements) {
              const maxSliceHeightPx = Math.round(m.canvasWidth * contentRatio);
              const slices = computeSmartPageSlices(
                m.canvasHeight,
                maxSliceHeightPx,
                m.blocks
              );
              expect(
                slices,
                `${unitId} Teacher Sheet page ${m.page} (height ${m.heightPx}px) spilled into ${slices.length} PDF slices`
              ).toHaveLength(1);
            }

            // 2. Verify native browser @media print produces exactly 4 physical A4 pages
            await page.setContent(fullDoc, { waitUntil: "load" });
            await page.emulateMedia({ media: "print" });
            const pdfBuffer = await page.pdf(PDF_OPTS);
            expect(
              countPdfPages(pdfBuffer),
              `${unitId} printed to wrong number of A4 pages`
            ).toBe(4);
          }
        );
      }
    }, 120_000);
  });
});
