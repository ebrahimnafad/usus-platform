import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getReadingLevel, getReadingStory } from "@/curriculum/reading-catalog";

const {
  hookStates,
  hookRefs,
  hookCallbacks,
  hookStateRef,
  printHtmlInIframeMock,
  renderHtmlToPdfFileMock,
  sharePrintPdfFileMock,
} = vi.hoisted(() => ({
  hookStates: [] as unknown[],
  hookRefs: [] as Array<{ current: unknown }>,
  hookCallbacks: [] as Array<{ fn: unknown; deps: unknown[] | undefined }>,
  hookStateRef: { cursor: 0, refCursor: 0, callbackCursor: 0 },
  printHtmlInIframeMock: vi.fn(),
  renderHtmlToPdfFileMock: vi.fn(),
  sharePrintPdfFileMock: vi.fn(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    default: actual,
    useState: (initial: unknown) => {
      const idx = hookStateRef.cursor++;
      if (!(idx in hookStates)) {
        hookStates[idx] =
          typeof initial === "function"
            ? (initial as () => unknown)()
            : initial;
      }
      const setState = (next: unknown) => {
        hookStates[idx] =
          typeof next === "function"
            ? (next as (prev: unknown) => unknown)(hookStates[idx])
            : next;
      };
      return [hookStates[idx], setState];
    },
    useRef: (initial: unknown) => {
      const idx = hookStateRef.refCursor++;
      if (!(idx in hookRefs)) {
        hookRefs[idx] = { current: initial };
      }
      return hookRefs[idx];
    },
    useCallback: (fn: unknown, deps: unknown[] | undefined) => {
      const idx = hookStateRef.callbackCursor++;
      hookCallbacks[idx] = { fn, deps };
      return hookCallbacks[idx].fn;
    },
    useEffect: () => {},
  };
});

vi.mock("@/lib/print-html-iframe", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/print-html-iframe")
  >("@/lib/print-html-iframe");
  return {
    ...actual,
    printHtmlInIframe: printHtmlInIframeMock,
    renderHtmlToPdfFile: renderHtmlToPdfFileMock,
  };
});

vi.mock("@/lib/share-print", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/share-print")>(
      "@/lib/share-print"
    );
  return {
    ...actual,
    sharePrintPdfFile: sharePrintPdfFileMock,
  };
});

import { ReadingPrintModal } from "@/components/reading/ReadingPrintModal";

interface CapturedShellProps {
  isPrinting: boolean;
  isSharing: boolean;
  shareFeedbackAr: string | null;
  onConfirm: () => Promise<void>;
  onShare: () => Promise<void>;
}

function renderModal(onClose = vi.fn()): CapturedShellProps {
  hookStateRef.cursor = 0;
  hookStateRef.refCursor = 0;
  hookStateRef.callbackCursor = 0;
  const level = getReadingLevel("level-1")!;
  const story = getReadingStory("level-1", 1)!;
  const element = ReadingPrintModal({
    isOpen: true,
    onClose,
    level,
    story,
    tashkeelMode: "full",
    includeStoryText: true,
  });
  return element!.props as unknown as CapturedShellProps;
}

describe("ReadingPrintModal handlePrint behavior", () => {
  beforeEach(() => {
    hookStates.length = 0;
    hookRefs.length = 0;
    hookCallbacks.length = 0;
    hookStateRef.cursor = 0;
    hookStateRef.refCursor = 0;
    hookStateRef.callbackCursor = 0;
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { share: vi.fn(), canShare: () => true });
    printHtmlInIframeMock.mockReset();
    renderHtmlToPdfFileMock.mockReset();
    sharePrintPdfFileMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("ignores handlePrint when isPrinting is already active", async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);
    printHtmlInIframeMock.mockResolvedValue(undefined);

    const onClose = vi.fn();
    const initial = renderModal(onClose);
    const firstPrintPromise = initial.onConfirm();

    // Re-render while first print is in flight: isPrinting should be true
    const whilePrinting = renderModal(onClose);
    expect(whilePrinting.isPrinting).toBe(true);

    // Second invocation should be ignored by guard
    await whilePrinting.onConfirm();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch(
      new Response(JSON.stringify({ html: "<p>ok</p>", title: "t" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    await firstPrintPromise;

    const afterPrint = renderModal(onClose);
    expect(afterPrint.isPrinting).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ignores handlePrint when isSharing is active", async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", {});
    renderHtmlToPdfFileMock.mockResolvedValue(
      new File(["pdf"], "sheet.pdf", { type: "application/pdf" })
    );
    sharePrintPdfFileMock.mockResolvedValue("shared");

    const onClose = vi.fn();
    const initial = renderModal(onClose);
    // First tap prepares the PDF; it cannot be shared until the file exists.
    const preparePromise = initial.onShare();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sharePrintPdfFileMock).not.toHaveBeenCalled();

    resolveFetch(
      new Response(JSON.stringify({ html: "<p>ok</p>", title: "t" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    await preparePromise;

    let resolveShare!: (value: "shared") => void;
    sharePrintPdfFileMock.mockReturnValue(
      new Promise<"shared">((resolve) => {
        resolveShare = resolve;
      })
    );

    const ready = renderModal(onClose);
    const sharePromise = ready.onShare();

    const whileSharing = renderModal(onClose);
    expect(whileSharing.isSharing).toBe(true);

    // Calling handlePrint while sharing is active must not trigger another fetch or print
    await whileSharing.onConfirm();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(printHtmlInIframeMock).not.toHaveBeenCalled();

    resolveShare("shared");
    await sharePromise;

    const afterShare = renderModal(onClose);
    expect(afterShare.isSharing).toBe(false);
  });

  it("shares the prepared PDF without refetching on the second tap", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ html: "<p>ok</p>", title: "t" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", {});
    const pdfFile = new File(["pdf"], "sheet.pdf", {
      type: "application/pdf",
    });
    renderHtmlToPdfFileMock.mockResolvedValue(pdfFile);
    sharePrintPdfFileMock.mockResolvedValue("shared");

    const initial = renderModal(vi.fn());
    await initial.onShare();
    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await renderModal(vi.fn()).onShare();
    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sharePrintPdfFileMock).toHaveBeenCalledWith(
      expect.objectContaining({ file: pdfFile })
    );
  });

  it("shows 'تعذّرت الطباعة', keeps modal open, resets isPrinting, and never calls window.print on failure", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("Network failure"));
    const windowPrintMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { print: windowPrintMock });

    const onClose = vi.fn();
    const initial = renderModal(onClose);
    await initial.onConfirm();

    const afterError = renderModal(onClose);
    expect(afterError.shareFeedbackAr).toBe("تعذّرت الطباعة");
    expect(afterError.isPrinting).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(windowPrintMock).not.toHaveBeenCalled();

    // Feedback clears after timer
    vi.advanceTimersByTime(2500);
    const afterTimer = renderModal(onClose);
    expect(afterTimer.shareFeedbackAr).toBeNull();
  });
});
