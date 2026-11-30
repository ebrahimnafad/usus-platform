// Debug probe: does the Teacher Sheet fit a mobile viewport without
// horizontal overflow? Red = horizontal scroll or an element wider than the
// viewport. Run: node scripts/scratch/teacher-sheet-mobile-probe.mjs
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const PATHNAME = process.env.PATHNAME ?? "/english/unit/L1-U1/teacher-sheet";
const WIDTHS = (process.env.WIDTHS ?? "320,360,390,414").split(",").map(Number);
const SHOT_DIR = path.resolve("layout-guard-output", "mobile-teacher-sheet");

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  let failures = 0;

  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}${PATHNAME}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await page
      .waitForSelector("[data-english-teacher-sheet]", { timeout: 60000 })
      .catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    const report = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const root = document.querySelector("[data-english-teacher-sheet]");
      const main = root?.closest("main") ?? null;
      const rect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          x: Math.round(r.x),
          width: Math.round(r.width),
          right: Math.round(r.right),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          overflowX: getComputedStyle(el).overflowX,
        };
      };
      const offenders = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > vw + 1 || r.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            id: el.id || null,
            cls: String(el.className).slice(0, 90),
            card: el.getAttribute("data-teacher-card-id"),
            x: Math.round(r.x),
            right: Math.round(r.right),
            width: Math.round(r.width),
          });
        }
      }
      offenders.sort((a, b) => b.width - a.width);
      return {
        viewport: vw,
        docScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        root: rect(root),
        main: rect(main),
        sheets: [...document.querySelectorAll("[data-teacher-sheet-page]")].map(
          rect
        ),
        offenderCount: offenders.length,
        offenders: offenders.slice(0, 12),
      };
    });

    const overflow = report.docScrollWidth - report.viewport;
    const pass = overflow <= 1;
    if (!pass) failures += 1;
    console.log(
      `${pass ? "PASS" : "FAIL"} width=${width} scrollWidth=${report.docScrollWidth} overflow=${overflow}px offenders=${report.offenderCount}`
    );
    console.log(JSON.stringify(report, null, 2));
    await page.screenshot({
      path: path.join(SHOT_DIR, `teacher-sheet-${width}.png`),
      fullPage: false,
    });
    await context.close();
  }

  await browser.close();
  process.exit(failures > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(error?.stack ?? error);
  process.exit(2);
});
