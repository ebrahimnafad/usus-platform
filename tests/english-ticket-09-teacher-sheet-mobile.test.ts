import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";
import { withHeadlessEdgePage } from "./helpers/english-browser";
import { decodeHtmlEntities } from "./helpers/html";

/**
 * Regression guard: the English Teacher Sheet route must fit mobile viewports
 * without horizontal page overflow. Before the fix the A4 sheets were pinned
 * to `width: 210mm` (794px) and the topbar breadcrumb strip had a ~460px
 * min-content width, forcing 400px+ of horizontal scrolling on phones.
 */
describe("English Teacher Sheet — mobile fit (no horizontal overflow)", () => {
  async function renderRouteHtml(): Promise<string> {
    const pageEl = await EnglishTeacherSheetPage({
      params: Promise.resolve({ unitId: "L1-U1" }),
    });
    return decodeHtmlEntities(renderToStaticMarkup(pageEl));
  }

  async function expectNoHorizontalOverflow(
    viewportWidth: number
  ): Promise<void> {
    const routeHtml = await renderRouteHtml();
    await withHeadlessEdgePage(
      { width: viewportWidth, height: 844 },
      async (page, compiledCss) => {
        const doc = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><style>html,body{margin:0;padding:0;}${compiledCss}</style></head><body>${routeHtml}</body></html>`;
        await page.setContent(doc, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);

        const m = await page.evaluate(() => ({
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          sheetWidth: document.querySelector<HTMLElement>(
            "[data-teacher-sheet-page]"
          )?.offsetWidth,
        }));

        expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth);
        // The A4 sheet must reflow to the viewport instead of pinning 794px
        expect(m.sheetWidth).toBeLessThanOrEqual(m.clientWidth);
      }
    );
  }

  it("fits a 320px viewport with zero horizontal overflow", async () => {
    await expectNoHorizontalOverflow(320);
  });

  it("fits a 390px viewport with zero horizontal overflow", async () => {
    await expectNoHorizontalOverflow(390);
  });

  it("still prints at the fixed A4 width (210mm ≈ 794px)", async () => {
    const routeHtml = await renderRouteHtml();
    await withHeadlessEdgePage(
      { width: 794, height: 1123 },
      async (page, compiledCss) => {
        const doc = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8" /><style>html,body{margin:0;padding:0;}${compiledCss}</style></head><body>${routeHtml}</body></html>`;
        await page.setContent(doc, { waitUntil: "load" });
        await page.emulateMedia({ media: "print" });
        const printWidth = await page.evaluate(
          () =>
            document.querySelector<HTMLElement>("[data-teacher-sheet-page]")
              ?.offsetWidth ?? 0
        );
        expect(printWidth).toBeGreaterThanOrEqual(790);
        expect(printWidth).toBeLessThanOrEqual(798);
      }
    );
  });
});
