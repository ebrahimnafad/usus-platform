/**
 * Single source of truth for A4 print & Share (PDF) page geometry across
 * Math, Reading, and English domains.
 */

export type PrintPageProfileId =
  "math-a4" | "reading-a4" | "english-a4" | "english-a6-grid";

export interface PageMarginsMm {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type RunningChromeMode =
  "math-header-and-footer" | "reading-continuation-header" | "none";

export interface PrintPageProfile {
  id: PrintPageProfileId;
  /** CSS selector matching the printable sheet root element. */
  selector: string;
  /** CSS `@page <name>` identifier used in `@media print`. */
  pageName: string;
  format: "a4";
  orientation: "portrait";
  /** Margins for page 2+ (and page 1 unless `firstPageMarginsMm` is set). */
  marginsMm: PageMarginsMm;
  /** Optional page 1 override (e.g. Reading's full-bleed `margin: 0`). */
  firstPageMarginsMm?: PageMarginsMm;
  /** Strip screen sheet padding/section borders in capture & print. */
  stripSheetPaddingInCapture: boolean;
  /** Single-page slice tolerance (1.0 = strict scale 1.0 per ADR-0013). */
  fitTolerance: number;
  /** Running header/footer behavior for multi-page documents. */
  runningChrome: RunningChromeMode;
}

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const PX_PER_MM = 96 / 25.4;

export const PRINT_PAGE_PROFILES: Record<PrintPageProfileId, PrintPageProfile> =
  {
    "math-a4": {
      id: "math-a4",
      selector: '.a4-sheet[data-worksheet-surface="true"]',
      pageName: "worksheet-page",
      format: "a4",
      orientation: "portrait",
      marginsMm: { top: 10, right: 10, bottom: 12, left: 10 },
      stripSheetPaddingInCapture: true,
      fitTolerance: 1.0,
      runningChrome: "math-header-and-footer",
    },
    "reading-a4": {
      id: "reading-a4",
      selector: ".reading-a4-sheet",
      pageName: "reading-page",
      format: "a4",
      orientation: "portrait",
      marginsMm: { top: 7, right: 0, bottom: 4, left: 0 },
      firstPageMarginsMm: { top: 0, right: 0, bottom: 0, left: 0 },
      stripSheetPaddingInCapture: false,
      fitTolerance: 1.0,
      runningChrome: "reading-continuation-header",
    },
    "english-a4": {
      id: "english-a4",
      selector: ".english-a4-sheet",
      pageName: "english-teacher-sheet",
      format: "a4",
      orientation: "portrait",
      marginsMm: { top: 8, right: 10, bottom: 8, left: 10 },
      stripSheetPaddingInCapture: true,
      fitTolerance: 1.0,
      runningChrome: "none",
    },
    "english-a6-grid": {
      id: "english-a6-grid",
      selector: ".english-a6-duplex-sheet, .english-a6-fold-sheet",
      pageName: "english-a6-duplex",
      format: "a4",
      orientation: "portrait",
      marginsMm: { top: 0, right: 0, bottom: 0, left: 0 },
      stripSheetPaddingInCapture: false,
      fitTolerance: 1.0,
      runningChrome: "none",
    },
  };

export const PRINT_PAGE_PROFILE_ORDER: readonly PrintPageProfileId[] = [
  "math-a4",
  "reading-a4",
  "english-a4",
  "english-a6-grid",
];

/** Default fallback profile when capturing an untagged `.a4-sheet` or `body`. */
export const DEFAULT_PRINT_PAGE_PROFILE: PrintPageProfile =
  PRINT_PAGE_PROFILES["math-a4"];

export function getEffectiveMarginsMm(
  profile: PrintPageProfile,
  pageIndex: number
): PageMarginsMm {
  if (pageIndex === 0 && profile.firstPageMarginsMm) {
    return profile.firstPageMarginsMm;
  }
  return profile.marginsMm;
}

export function getContentWidthMm(margins: PageMarginsMm): number {
  return A4_WIDTH_MM - margins.left - margins.right;
}

export function getContentHeightMm(margins: PageMarginsMm): number {
  return A4_HEIGHT_MM - margins.top - margins.bottom;
}

/**
 * Compute CSS capture width in pixels from the printable content width
 * (`210mm - left - right`), distinguishing 190mm content-box profiles (718px)
 * from 210mm full-page profiles (794px).
 */
export function getCaptureWidthPx(margins: PageMarginsMm): number {
  return Math.round(getContentWidthMm(margins) * PX_PER_MM);
}

/** Match a sheet DOM element to its domain `PrintPageProfile`. */
export function resolvePageProfileForElement(
  el: Pick<Element, "matches"> | null | undefined
): PrintPageProfile {
  if (!el || typeof el.matches !== "function") {
    return DEFAULT_PRINT_PAGE_PROFILE;
  }
  for (const id of PRINT_PAGE_PROFILE_ORDER) {
    const profile = PRINT_PAGE_PROFILES[id];
    if (el.matches(profile.selector)) {
      return profile;
    }
  }
  return DEFAULT_PRINT_PAGE_PROFILE;
}

/**
 * Generate capture-mode CSS rules per profile so offscreen `html-to-image`
 * capture matches `@media print` geometry without shrinking full-bleed sheets.
 */
export function buildCaptureParityCss(): string {
  const perProfileRules = PRINT_PAGE_PROFILE_ORDER.map((id) => {
    const profile = PRINT_PAGE_PROFILES[id];
    const widthPx = getCaptureWidthPx(getEffectiveMarginsMm(profile, 0));
    const paddingRule = profile.stripSheetPaddingInCapture
      ? "padding: 0 !important;"
      : "";
    return `${profile.selector} {
  width: ${widthPx}px !important;
  min-height: 0 !important;
  ${paddingRule}
  margin: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
}`;
  }).join("\n");

  return `
.no-print {
  display: none !important;
}
${perProfileRules}
.a4-sheet[data-worksheet-surface="true"] > [data-worksheet-footer="true"] {
  display: none !important;
}
.a4-sheet[data-worksheet-surface="true"] [data-section-id] {
  border: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
}
`;
}

const EASTERN_ARABIC_DIGITS = [
  "٠",
  "١",
  "٢",
  "٣",
  "٤",
  "٥",
  "٦",
  "٧",
  "٨",
  "٩",
];

/** Format `PageMarginsMm` as a CSS `margin:` value (`top right bottom left`). */
export function formatPageMarginCss(margins: PageMarginsMm): string {
  if (
    margins.top === 0 &&
    margins.right === 0 &&
    margins.bottom === 0 &&
    margins.left === 0
  ) {
    return "0";
  }
  return `${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm`;
}

/** Convert an integer to Eastern Arabic numerals per ADR-0001. */
export function formatEasternArabicDigits(value: number): string {
  return String(Math.trunc(value)).replace(/\d/g, (d) => {
    return EASTERN_ARABIC_DIGITS[Number(d)] ?? d;
  });
}
