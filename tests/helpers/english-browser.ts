import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { Page } from "playwright";

let cachedCssPromise: Promise<string> | null = null;

/**
 * Compiles `src/app/globals.css` through PostCSS + `@tailwindcss/postcss` once
 * per test worker so headless Edge tests share the compiled stylesheet.
 */
export function compileGlobalsCss(): Promise<string> {
  if (!cachedCssPromise) {
    cachedCssPromise = (async () => {
      const req = createRequire(import.meta.url);
      const postcss = req("postcss");
      const tailwind = req("@tailwindcss/postcss");
      const globalsCssPath = path.join(
        process.cwd(),
        "src",
        "app",
        "globals.css"
      );
      const result = await postcss([tailwind()]).process(
        fs.readFileSync(globalsCssPath, "utf8"),
        { from: globalsCssPath }
      );
      return result.css;
    })();
  }
  return cachedCssPromise;
}

/**
 * Launches a headless Microsoft Edge page at the requested viewport size,
 * passes it along with the compiled `globals.css` to `fn`, and guarantees
 * browser cleanup.
 */
export async function withHeadlessEdgePage<T>(
  viewport: { width: number; height: number },
  fn: (page: Page, compiledCss: string) => Promise<T>
): Promise<T> {
  const [compiledCss, { chromium }] = await Promise.all([
    compileGlobalsCss(),
    import("playwright"),
  ]);
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport });
    return await fn(page, compiledCss);
  } finally {
    await browser.close();
  }
}
