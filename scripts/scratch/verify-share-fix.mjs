// Verify the share fix end-to-end in a real browser.
//
// Emulates an Android-class browser that DOES support PDF file sharing and
// enforces Chromium's transient-activation rule: navigator.share rejects with
// NotAllowedError when called more than 5s after the last tap. The old code
// called share ~5-20s after the tap and surfaced "المشاركة غير مدعومة هنا".
//
// Expected with the fix:
//   tap 1 -> "جارٍ تجهيز PDF..." -> "الملف جاهز — اضغط «مشاركة»"
//   tap 2 -> navigator.share within milliseconds -> "تمت المشاركة ✓"
//
// Usage: node scripts/scratch/verify-share-fix.mjs [--prod]

import { spawn } from "node:child_process";
import { chromium } from "playwright";

const PORT = Number(process.env.REPRO_PORT ?? 3361);
const BASE_URL = `http://localhost:${PORT}`;
const PROD = process.argv.includes("--prod");
const READY = "الملف جاهز — اضغط «مشاركة»";
const SHARED = "تمت المشاركة ✓";
const UNSUPPORTED = "المشاركة غير مدعومة هنا";

async function waitUrl(url, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

function initScript() {
  const proto = Object.getPrototypeOf(navigator);
  window.__shareProbe = { calls: [], lastGestureAt: 0 };

  for (const type of ["pointerdown", "touchstart", "click"]) {
    window.addEventListener(
      type,
      () => {
        window.__shareProbe.lastGestureAt = Date.now();
      },
      true
    );
  }

  Object.defineProperty(proto, "canShare", {
    configurable: true,
    writable: true,
    value: (data) => Array.isArray(data?.files) && data.files.length > 0,
  });

  Object.defineProperty(proto, "share", {
    configurable: true,
    writable: true,
    value: async (data) => {
      const at = Date.now();
      const sinceGesture = at - window.__shareProbe.lastGestureAt;
      window.__shareProbe.calls.push({
        at,
        sinceGesture,
        files: ((data && data.files) || []).map((f) => ({
          name: f.name,
          type: f.type,
          size: f.size,
        })),
      });
      if (sinceGesture > 5000) {
        throw new DOMException(
          "Must be handling a user gesture to perform a share request.",
          "NotAllowedError"
        );
      }
      return undefined;
    },
  });
}

async function main() {
  console.log(
    `Starting Next.js ${PROD ? "production" : "dev"} server on ${PORT}...`
  );
  const server = spawn(
    "npx",
    PROD
      ? ["next", "start", "-p", String(PORT)]
      : ["next", "dev", "-p", String(PORT)],
    { shell: true, stdio: "ignore" }
  );

  const cleanup = () => {
    try {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(server.pid), "/f", "/t"]);
      } else {
        server.kill();
      }
    } catch {}
  };
  process.on("exit", cleanup);
  process.on("SIGINT", cleanup);

  try {
    await waitUrl(`${BASE_URL}/math`);
    await waitUrl(`${BASE_URL}/math/k?lesson=1&seed=SHARE-FIX`, 180000);

    const browser = await chromium.launch({
      channel: "msedge",
      headless: true,
    });
    try {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript(initScript);

      await page.goto(`${BASE_URL}/math/k?lesson=1&seed=SHARE-FIX`);
      await page.waitForSelector('[data-studio-canvas="true"]');
      await page.waitForSelector('[data-print-trigger="true"]');

      await page.click('[data-print-trigger="true"]');
      await page.waitForSelector('[data-print-modal="true"]');

      const shareButton = page.locator('[data-print-share="true"]');
      const labels = [];
      let sawUnsupported = false;
      let sawReady = false;
      let sawShared = false;

      const record = async () => {
        const text = (await shareButton.textContent())?.trim() ?? "";
        if (text && labels[labels.length - 1] !== text) labels.push(text);
        if (text === UNSUPPORTED) sawUnsupported = true;
        if (text === READY) sawReady = true;
        if (text === SHARED) sawShared = true;
        return text;
      };

      // Tap 1: prepares the PDF.
      await shareButton.click();
      const firstDeadline = Date.now() + 180000;
      while (Date.now() < firstDeadline) {
        const text = await record();
        if (text === READY || text === UNSUPPORTED) break;
        await page.waitForTimeout(200);
      }

      if (sawUnsupported) {
        throw new Error(
          `RED: first tap reported "${UNSUPPORTED}" instead of preparing the PDF`
        );
      }
      if (!sawReady) {
        throw new Error(
          `PDF was not prepared; button labels seen: ${labels.join(" | ")}`
        );
      }

      // Tap 2: shares the already-prepared file.
      await shareButton.click();
      const secondDeadline = Date.now() + 30000;
      while (Date.now() < secondDeadline) {
        const text = await record();
        if (text === SHARED || text === UNSUPPORTED) break;
        await page.waitForTimeout(100);
      }

      const probe = await page.evaluate(() => window.__shareProbe);
      const call = probe.calls[0];

      console.log(
        JSON.stringify(
          { labels, sawShared, sawUnsupported, shareCalls: probe.calls },
          null,
          2
        )
      );

      if (sawUnsupported || !sawShared) {
        throw new Error(
          `RED: expected "${SHARED}", labels: ${labels.join(" | ")}`
        );
      }
      if (!call) {
        throw new Error("RED: navigator.share was never called");
      }
      if (call.sinceGesture > 5000) {
        throw new Error(
          `RED: navigator.share ran ${call.sinceGesture}ms after the tap (activation window is 5000ms)`
        );
      }

      console.log(
        `GREEN: PDF prepared, then shared ${call.sinceGesture}ms after the tap.`
      );
    } finally {
      await browser.close();
    }
  } finally {
    cleanup();
  }
}

main().catch((err) => {
  console.error(String(err?.message ?? err));
  process.exitCode = 1;
});
