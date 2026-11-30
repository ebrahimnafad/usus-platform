export interface SharePrintContentOptions {
  title: string;
  text: string;
  url: string;
}

export type SharePrintResult =
  "shared" | "copied" | "cancelled" | "unsupported";

export interface SharePrintPdfFileOptions {
  title: string;
  text: string;
  file: File;
}

export type SharePrintPdfResult =
  "shared" | "cancelled" | "unsupported" | "failed";

const PDF_MIME = "application/pdf";

function canShareFiles(file: File): boolean {
  if (typeof navigator === "undefined") return false;
  if (
    typeof navigator.share !== "function" ||
    typeof navigator.canShare !== "function"
  ) {
    return false;
  }
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/**
 * Cheap capability probe used to avoid rendering a PDF on devices that can
 * never share it. Mirrors the check `sharePrintPdfFile` performs with the real
 * file, but with a throwaway probe file.
 */
export function isPdfFileShareSupported(): boolean {
  try {
    const probe = new File(
      [new Uint8Array([0x25, 0x50, 0x44, 0x46])],
      "probe.pdf",
      {
        type: PDF_MIME,
      }
    );
    return canShareFiles(probe);
  } catch {
    return false;
  }
}

/**
 * Share a printable worksheet/story link via the native Web Share API on
 * mobile/supporting browsers, falling back to clipboard copy on desktop.
 */
export async function sharePrintContent({
  title,
  text,
  url,
}: SharePrintContentOptions): Promise<SharePrintResult> {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall through to clipboard fallback if navigator.share rejects for other reasons
    }
  }

  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      return "unsupported";
    }
  }

  return "unsupported";
}

/**
 * Share a generated PDF `File` exclusively via the native Web Share API
 * (`navigator.share({ files })`). Never falls back to downloading to local storage.
 *
 * `navigator.share` requires transient user activation, so callers must invoke
 * this synchronously from the click/tap handler with a file that is already
 * prepared — awaiting PDF generation first exhausts the activation window.
 */
export async function sharePrintPdfFile({
  title,
  text,
  file,
}: SharePrintPdfFileOptions): Promise<SharePrintPdfResult> {
  if (!canShareFiles(file)) {
    return "unsupported";
  }

  try {
    await navigator.share({ title, text, files: [file] });
    return "shared";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return "cancelled";
    }
    // A real failure (lost user activation, oversized payload, OS refusal) is
    // not the same as "this browser cannot share files" and must not be
    // reported as such.
    return "failed";
  }
}
