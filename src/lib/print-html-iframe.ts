import printFontsConfig from "@/config/print-fonts.json";
import {
  buildCaptureParityCss,
  formatEasternArabicDigits,
  getContentHeightMm,
  getContentWidthMm,
  getEffectiveMarginsMm,
  resolvePageProfileForElement,
  type PageMarginsMm,
  type PrintPageProfile,
} from "@/lib/print-page-profiles";

export type PrintColorMode = "color" | "bw";
export type PrintFontId = "cairo" | "amiri" | "noto-naskh" | "aref-ruqaa";
export type PrintScope = "lesson" | "unit";
export type PrintViewOption = "worksheet" | "answer-key" | "both";
export type ReadingPrintScope = "story" | "level";
export type ReadingPrintViewOption = "student" | "answer-key" | "both";

export interface PrintFontOption {
  id: PrintFontId;
  labelAr: string;
  subtitleAr: string;
  cssStack: string;
}

const FONT_METADATA: Record<
  PrintFontId,
  { family: string; labelAr: string; subtitleAr: string; fallback: string }
> = {
  cairo: {
    family: "Cairo",
    labelAr: "القاهرة",
    subtitleAr: "عصري وواضح",
    fallback: '"Segoe UI", Tahoma, sans-serif',
  },
  amiri: {
    family: "Amiri",
    labelAr: "الأميري",
    subtitleAr: "نسخ كلاسيكي",
    fallback: '"Noto Naskh Arabic", serif',
  },
  "noto-naskh": {
    family: "Noto Naskh Arabic",
    labelAr: "النسخ العربي",
    subtitleAr: "مريح للتشكيل",
    fallback: '"Amiri", serif',
  },
  "aref-ruqaa": {
    family: "Aref Ruqaa",
    labelAr: "عريف رقعة",
    subtitleAr: "خط الرقعة الأصيل",
    fallback: '"Amiri", serif',
  },
};

export const PRINT_FONT_OPTIONS: readonly PrintFontOption[] = (
  Object.entries(FONT_METADATA) as Array<
    [PrintFontId, (typeof FONT_METADATA)[PrintFontId]]
  >
)
  .filter(([, meta]) => printFontsConfig.families.includes(meta.family))
  .map(([id, meta]) => ({
    id,
    labelAr: meta.labelAr,
    subtitleAr: meta.subtitleAr,
    cssStack: `"${meta.family}", ${meta.fallback}`,
  }));

/** Wrap individual rendered A4 sheet markups with page-break containers. */
export function wrapPrintSheetsHtml(markups: string[]): string {
  return markups
    .map((markup) => `<div class="print-unit-sheet">${markup}</div>`)
    .join("\n");
}

export function resolvePrintFontStack(fontId?: PrintFontId): string {
  const found = PRINT_FONT_OPTIONS.find((opt) => opt.id === fontId);
  return found ? found.cssStack : PRINT_FONT_OPTIONS[0].cssStack;
}

/**
 * Normalize a print document title so browsers (Save as PDF) produce a clean,
 * concise filename without OS-forbidden characters (`\ / : * ? " < > |`).
 */
export function sanitizePrintFilenameTitle(raw: string): string {
  return raw
    .replace(/[\\/:*?"<>|]+/g, " - ")
    .replace(/\s+/g, " ")
    .replace(/^(?:\s*-\s*)+|(?:\s*-\s*)+$/g, "")
    .trim();
}

export interface PrintHtmlInIframeOptions {
  bodyHtml: string;
  title: string;
  colorMode?: PrintColorMode;
  fontFamily?: PrintFontId;
}

const A4_SHEET_ROOT_SELECTORS = [
  ".a4-sheet",
  ".reading-a4-sheet",
  ".english-a4-sheet",
] as const;

const A6_CARD_SHEET_ROOT_SELECTORS = [
  ".english-a6-fold-sheet",
  ".english-a6-duplex-sheet",
] as const;

const A4_SHEET_ROOT_SELECTOR = A4_SHEET_ROOT_SELECTORS.join(",\n  ");
const A6_CARD_SHEET_ROOT_SELECTOR = A6_CARD_SHEET_ROOT_SELECTORS.join(",\n  ");

export const PRINTABLE_SHEET_ROOT_SELECTOR = [
  ...A4_SHEET_ROOT_SELECTORS,
  ...A6_CARD_SHEET_ROOT_SELECTORS,
].join(", ");

const BW_INK_SAVING_CSS = `
@media all {
  [data-worksheet-surface="true"],
  ${A4_SHEET_ROOT_SELECTOR},
  ${A6_CARD_SHEET_ROOT_SELECTOR} {
    filter: grayscale(100%) contrast(1.08);
  }
  [data-worksheet-surface="true"] header,
  [data-worksheet-surface="true"] [data-section-id],
  [data-worksheet-surface="true"] [data-exercise-id],
  [data-worksheet-surface="true"] [data-strategy-hint="true"],
  .reading-a4-sheet header,
  .reading-a4-sheet section,
  .english-a4-sheet header,
  .english-a4-sheet section {
    background: #ffffff !important;
    background-image: none !important;
  }
  [data-worksheet-surface="true"] header,
  .reading-a4-sheet header,
  .english-a4-sheet header {
    border-color: #1e293b !important;
  }
  [data-worksheet-surface="true"] [data-section-id],
  .reading-a4-sheet section,
  .english-a4-sheet section {
    border-color: #334155 !important;
  }
  [data-worksheet-surface="true"] [data-section-id] > div:first-child {
    background: #f1f5f9 !important;
    border-bottom: 1px solid #94a3b8;
  }
}
`;

const MULTI_SHEET_BREAK_CSS = `
.print-unit-sheet + .print-unit-sheet {
  break-before: page;
  page-break-before: always;
}
`;

const CAPTURE_PRINT_PARITY_CSS = buildCaptureParityCss();

export interface PageBreakBlock {
  top: number;
  bottom: number;
  keepWithNext?: boolean;
}

export interface PageSliceRange {
  startY: number;
  endY: number;
}

export interface ComputeSmartPageSlicesOptions {
  /** Max slice height for page 2+ when page 1 has different margins (e.g. Reading). */
  continuationMaxPageHeightPx?: number;
  /** Single-page tolerance multiplier (default 1.0 per ADR-0013). */
  fitTolerance?: number;
}

/**
 * Partition a tall rendered sheet into A4-height slices without cutting through
 * indivisible blocks (`break-inside: avoid`) or orphaning section headers.
 */
export function computeSmartPageSlices(
  totalHeightPx: number,
  maxPageHeightPx: number,
  blocks: readonly PageBreakBlock[],
  options?: ComputeSmartPageSlicesOptions
): PageSliceRange[] {
  const continuationMaxHeightPx =
    options?.continuationMaxPageHeightPx ?? maxPageHeightPx;
  const fitTolerance = options?.fitTolerance ?? 1.02;

  if (
    totalHeightPx <= 0 ||
    maxPageHeightPx <= 0 ||
    continuationMaxHeightPx <= 0
  ) {
    return [];
  }
  if (totalHeightPx <= maxPageHeightPx * fitTolerance) {
    return [{ startY: 0, endY: totalHeightPx }];
  }

  const slices: PageSliceRange[] = [];
  let startY = 0;
  let pageIndex = 0;

  while (startY < totalHeightPx) {
    const pageBudgetPx =
      pageIndex === 0 ? maxPageHeightPx : continuationMaxHeightPx;
    const idealEnd = startY + pageBudgetPx;
    if (idealEnd >= totalHeightPx) {
      slices.push({ startY, endY: totalHeightPx });
      break;
    }

    let cutY = idealEnd;
    for (const block of blocks) {
      if (block.top > startY + 24 && block.top < cutY && block.bottom > cutY) {
        cutY = Math.max(startY + 24, Math.floor(block.top) - 4);
      }
    }

    // Avoid orphaning a section header right at the bottom of a page
    for (const block of blocks) {
      if (
        block.keepWithNext &&
        block.top > startY + 24 &&
        block.bottom <= cutY &&
        cutY - block.bottom < 48
      ) {
        cutY = Math.max(startY + 24, Math.floor(block.top) - 4);
      }
    }

    if (cutY <= startY) {
      cutY = idealEnd;
    }

    slices.push({ startY, endY: cutY });
    startY = cutY;
    pageIndex += 1;
  }

  return slices;
}

function collectHeadStylesHtml(): string {
  if (typeof document === "undefined") return "";
  const nodes = document.querySelectorAll('style, link[rel="stylesheet"]');
  const parts: string[] = [];
  nodes.forEach((node) => {
    parts.push(node.outerHTML);
  });
  return parts.join("\n");
}

interface MountedPrintIframe {
  iframe: HTMLIFrameElement;
  doc: Document;
  win: Window;
  safeTitle: string;
  cleanup: () => void;
}

async function mountPrintIframe({
  bodyHtml,
  title,
  colorMode = "color",
  fontFamily = "cairo",
  visibleForCapture = false,
}: PrintHtmlInIframeOptions & {
  visibleForCapture?: boolean;
}): Promise<MountedPrintIframe | null> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("data-print-iframe", "true");
  iframe.style.position = "fixed";
  if (visibleForCapture) {
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "794px";
    iframe.style.height = "1123px";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
  } else {
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.visibility = "hidden";
  }
  iframe.style.border = "0";

  const headStyles = collectHeadStylesHtml();
  const printFontsLink = `<link rel="stylesheet" crossorigin="anonymous" href="${printFontsConfig.stylesheetHref}" />`;
  const baseHref =
    typeof window !== "undefined" && window.location?.href
      ? `<base href="${window.location.href.replace(/"/g, "&quot;")}" />`
      : "";
  const bwCss = colorMode === "bw" ? BW_INK_SAVING_CSS : "";
  const captureCss = visibleForCapture ? CAPTURE_PRINT_PARITY_CSS : "";
  const fontStack = resolvePrintFontStack(fontFamily);
  const fontCss = `
html, body, ${A4_SHEET_ROOT_SELECTORS.join(", ")}, [data-worksheet-surface="true"], .font-serif {
  font-family: ${fontStack} !important;
}
${A6_CARD_SHEET_ROOT_SELECTOR} {
  font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif !important;
}
`;

  const safeTitle = sanitizePrintFilenameTitle(title) || "ورقة-عمل";
  const docHtml = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  ${baseHref}
  <title>${safeTitle.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</title>
  ${printFontsLink}
  ${headStyles}
  <style>
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
    }
    ${fontCss}
    ${MULTI_SHEET_BREAK_CSS}
    ${bwCss}
    ${captureCss}
  </style>
</head>
<body class="${colorMode === "bw" ? "print-bw" : "print-color"}">
  ${bodyHtml}
</body>
</html>`;

  const previousTitle = document.title;
  if (!visibleForCapture) {
    document.title = safeTitle;
  }
  document.body.appendChild(iframe);

  const cleanup = () => {
    if (!visibleForCapture) {
      document.title = previousTitle;
    }
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    cleanup();
    return null;
  }

  doc.open();
  doc.write(docHtml);
  doc.close();

  // Wait for all stylesheet <link> elements to finish loading before printing/capturing
  const stylesheetLinks = Array.from(
    doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
  );
  if (stylesheetLinks.length > 0) {
    await Promise.race([
      Promise.all(
        stylesheetLinks.map((link) =>
          link.sheet
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                link.addEventListener("load", () => resolve(), {
                  once: true,
                });
                link.addEventListener("error", () => resolve(), {
                  once: true,
                });
              })
        )
      ),
      new Promise<void>((r) => setTimeout(r, 5000)),
    ]);
  }

  // Wait for font/style application on the new document
  await new Promise<void>((resolve) => {
    const fontsReady = (doc as Document & { fonts?: FontFaceSet }).fonts?.ready;
    if (fontsReady && typeof fontsReady.then === "function") {
      Promise.race([
        fontsReady.then(() => undefined),
        new Promise<void>((r) => setTimeout(r, 2000)),
      ]).then(resolve);
    } else {
      setTimeout(resolve, 30);
    }
  });

  // Ensure layout has been computed with loaded styles
  if (typeof win.requestAnimationFrame === "function") {
    await new Promise<void>((resolve) => {
      win.requestAnimationFrame(() =>
        win.requestAnimationFrame(() => resolve())
      );
    });
  }

  return { iframe, doc, win, safeTitle, cleanup };
}

/**
 * Print clean A4 worksheet HTML via a hidden same-origin iframe (ADR-0017).
 * Avoids any Playwright/server-PDF round-trip so printing opens in milliseconds.
 */
export async function printHtmlInIframe(
  options: PrintHtmlInIframeOptions
): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  let mounted: MountedPrintIframe | null = null;
  try {
    mounted = await mountPrintIframe(options);
    if (!mounted) {
      window.print();
      return;
    }

    const { win, cleanup } = mounted;
    win.addEventListener("afterprint", cleanup, { once: true });
    win.focus();
    win.print();

    // Fallback cleanup in case afterprint does not fire in some browsers
    setTimeout(cleanup, 60_000);
  } catch {
    mounted?.cleanup();
    window.print();
  }
}

/**
 * Captures an element to a canvas via `html-to-image`, retrying with
 * `skipFonts: true` if a cross-origin stylesheet triggers a `SecurityError`
 * when reading `CSSStyleSheet.cssRules`.
 */
export async function captureTargetCanvas(
  toCanvasFn: (
    node: HTMLElement,
    options?: {
      pixelRatio?: number;
      backgroundColor?: string;
      skipFonts?: boolean;
    }
  ) => Promise<HTMLCanvasElement>,
  target: HTMLElement,
  pixelRatio: number
): Promise<HTMLCanvasElement> {
  try {
    return await toCanvasFn(target, {
      pixelRatio,
      backgroundColor: "#ffffff",
    });
  } catch (error) {
    const isCssRulesSecurityError =
      error instanceof Error &&
      (error.name === "SecurityError" ||
        error.message.includes("cssRules") ||
        error.message.includes("CSSStyleSheet"));
    if (!isCssRulesSecurityError) {
      throw error;
    }
    return await toCanvasFn(target, {
      pixelRatio,
      backgroundColor: "#ffffff",
      skipFonts: true,
    });
  }
}

/**
 * Render an RTL Arabic running header/footer strip onto an offscreen canvas so
 * `jsPDF` embeds properly shaped Arabic text in margin bands without overlapping content.
 */
function renderRunningChromeStripDataUrl(
  text: string,
  widthMm: number,
  heightMm: number,
  fontStack: string
): string | null {
  if (typeof document === "undefined" || !text.trim()) return null;
  const pxPerMm = (96 / 25.4) * 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(widthMm * pxPerMm));
  canvas.height = Math.max(1, Math.round(heightMm * pxPerMm));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#475569";
  ctx.font = `700 ${Math.round(10.5 * 2)}px ${fontStack}`;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

function stampRunningChromeOnPdfPage(params: {
  pdf: {
    addImage: (
      imageData: string,
      format: string,
      x: number,
      y: number,
      w: number,
      h: number,
      alias?: string,
      compression?: "NONE" | "FAST" | "MEDIUM" | "SLOW"
    ) => unknown;
  };
  profile: PrintPageProfile;
  pageMargins: PageMarginsMm;
  pageIndex: number;
  totalPages: number;
  runningHeaderText: string | null;
  fontStack: string;
}): void {
  const {
    pdf,
    profile,
    pageMargins,
    pageIndex,
    totalPages,
    runningHeaderText,
    fontStack,
  } = params;
  const contentWidthMm = getContentWidthMm(pageMargins);

  if (profile.runningChrome === "math-header-and-footer") {
    if (pageIndex > 0 && runningHeaderText && pageMargins.top >= 6) {
      const bandHeightMm = 5;
      const yMm = Math.max(1, (pageMargins.top - bandHeightMm) / 2);
      const topStrip = renderRunningChromeStripDataUrl(
        runningHeaderText,
        contentWidthMm,
        bandHeightMm,
        fontStack
      );
      if (topStrip) {
        pdf.addImage(
          topStrip,
          "PNG",
          pageMargins.left,
          yMm,
          contentWidthMm,
          bandHeightMm,
          undefined,
          "FAST"
        );
      }
    }

    if (pageMargins.bottom >= 6) {
      const bandHeightMm = 5;
      const yMm =
        297 - pageMargins.bottom + (pageMargins.bottom - bandHeightMm) / 2;
      const footerText = `صفحة ${formatEasternArabicDigits(
        pageIndex + 1
      )} من ${formatEasternArabicDigits(totalPages)}`;
      const bottomStrip = renderRunningChromeStripDataUrl(
        footerText,
        contentWidthMm,
        bandHeightMm,
        fontStack
      );
      if (bottomStrip) {
        pdf.addImage(
          bottomStrip,
          "PNG",
          pageMargins.left,
          yMm,
          contentWidthMm,
          bandHeightMm,
          undefined,
          "FAST"
        );
      }
    }
    return;
  }

  if (
    profile.runningChrome === "reading-continuation-header" &&
    pageIndex > 0 &&
    runningHeaderText &&
    pageMargins.top >= 5
  ) {
    const bandHeightMm = 4.5;
    const yMm = Math.max(1, (pageMargins.top - bandHeightMm) / 2);
    const headerText = `${runningHeaderText} | صفحة ${formatEasternArabicDigits(
      pageIndex + 1
    )}`;
    const topStrip = renderRunningChromeStripDataUrl(
      headerText,
      contentWidthMm,
      bandHeightMm,
      fontStack
    );
    if (topStrip) {
      pdf.addImage(
        topStrip,
        "PNG",
        pageMargins.left,
        yMm,
        contentWidthMm,
        bandHeightMm,
        undefined,
        "FAST"
      );
    }
  }
}

/**
 * Render printable A4 HTML client-side into a real PDF `File` object so the
 * Share button can attach an actual `.pdf` via the Web Share API (`files`).
 */
export async function renderHtmlToPdfFile(
  options: PrintHtmlInIframeOptions
): Promise<File> {
  const mounted = await mountPrintIframe({
    ...options,
    visibleForCapture: true,
  });
  if (!mounted) {
    throw new Error("Could not mount offscreen frame for PDF generation");
  }

  try {
    const { doc, safeTitle } = mounted;
    const [{ toCanvas }, { jsPDF }] = await Promise.all([
      import("html-to-image"),
      import("jspdf"),
    ]);

    const sheetNodes = Array.from(
      doc.querySelectorAll<HTMLElement>(PRINTABLE_SHEET_ROOT_SELECTOR)
    );
    const targets = sheetNodes.length > 0 ? sheetNodes : [doc.body];
    const fontStack = resolvePrintFontStack(options.fontFamily);

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pixelRatio = 2;
    let isFirstPdfPage = true;

    for (const target of targets) {
      const profile = resolvePageProfileForElement(target);
      const firstMargins = getEffectiveMarginsMm(profile, 0);
      const contMargins = getEffectiveMarginsMm(profile, 1);
      const firstContentRatio =
        getContentHeightMm(firstMargins) / getContentWidthMm(firstMargins);
      const contContentRatio =
        getContentHeightMm(contMargins) / getContentWidthMm(contMargins);

      const targetRect = target.getBoundingClientRect();
      const blocks: PageBreakBlock[] = Array.from(
        target.querySelectorAll<HTMLElement>(
          "[data-exercise-id], .break-inside-avoid, [data-reading-block], header, footer, [data-section-id] > div:first-child"
        )
      ).map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          top: (rect.top - targetRect.top) * pixelRatio,
          bottom: (rect.bottom - targetRect.top) * pixelRatio,
          keepWithNext: el.matches("[data-section-id] > div:first-child"),
        };
      });

      const canvas = await captureTargetCanvas(toCanvas, target, pixelRatio);

      const firstMaxSliceHeightPx = Math.round(
        canvas.width * firstContentRatio
      );
      const contMaxSliceHeightPx = Math.round(canvas.width * contContentRatio);
      const slices = computeSmartPageSlices(
        canvas.height,
        firstMaxSliceHeightPx,
        blocks,
        {
          continuationMaxPageHeightPx: contMaxSliceHeightPx,
          fitTolerance: profile.fitTolerance,
        }
      );

      const runningHeaderText = target.getAttribute("data-running-header");

      for (let sliceIdx = 0; sliceIdx < slices.length; sliceIdx += 1) {
        const slice = slices[sliceIdx];
        if (!isFirstPdfPage) pdf.addPage(profile.format, profile.orientation);
        isFirstPdfPage = false;

        const pageMargins = getEffectiveMarginsMm(profile, sliceIdx);
        const contentWidthMm = getContentWidthMm(pageMargins);
        const contentHeightMm = getContentHeightMm(pageMargins);

        const sliceHeight = slice.endY - slice.startY;
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;
        const ctx = pageCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            slice.startY,
            canvas.width,
            sliceHeight,
            0,
            0,
            canvas.width,
            sliceHeight
          );
        }
        const sliceDataUrl = pageCanvas.toDataURL("image/jpeg", 0.94);
        const sliceHeightMm = Math.min(
          contentHeightMm,
          (sliceHeight / canvas.width) * contentWidthMm
        );
        pdf.addImage(
          sliceDataUrl,
          "JPEG",
          pageMargins.left,
          pageMargins.top,
          contentWidthMm,
          sliceHeightMm,
          undefined,
          "FAST"
        );

        stampRunningChromeOnPdfPage({
          pdf,
          profile,
          pageMargins,
          pageIndex: sliceIdx,
          totalPages: slices.length,
          runningHeaderText,
          fontStack,
        });
      }
    }

    const blob = pdf.output("blob");
    return new File([blob], `${safeTitle}.pdf`, { type: "application/pdf" });
  } finally {
    mounted.cleanup();
  }
}
