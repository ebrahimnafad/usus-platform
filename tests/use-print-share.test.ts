import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface EffectRecord {
  deps: unknown[] | undefined;
  cleanup: (() => void) | void;
}

const {
  hookStates,
  hookRefs,
  hookCallbacks,
  hookEffects,
  hookStateRef,
  renderHtmlToPdfFileMock,
  sharePrintPdfFileMock,
} = vi.hoisted(() => ({
  hookStates: [] as unknown[],
  hookRefs: [] as Array<{ current: unknown }>,
  hookCallbacks: [] as Array<{ fn: unknown; deps: unknown[] | undefined }>,
  hookEffects: [] as EffectRecord[],
  hookStateRef: {
    stateCursor: 0,
    refCursor: 0,
    callbackCursor: 0,
    effectCursor: 0,
    pendingEffects: [] as Array<{
      idx: number;
      effect: () => (() => void) | void;
      deps: unknown[] | undefined;
    }>,
  },
  renderHtmlToPdfFileMock: vi.fn(),
  sharePrintPdfFileMock: vi.fn(),
}));

function depsChanged(
  prev: unknown[] | undefined,
  next: unknown[] | undefined
): boolean {
  if (!prev || !next) return true;
  if (prev.length !== next.length) return true;
  return prev.some((v, i) => !Object.is(v, next[i]));
}

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    default: actual,
    useState: (initial: unknown) => {
      const idx = hookStateRef.stateCursor++;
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
      const prev = hookCallbacks[idx];
      if (!prev || depsChanged(prev.deps, deps)) {
        hookCallbacks[idx] = { fn, deps };
      }
      return hookCallbacks[idx].fn;
    },
    useEffect: (
      effect: () => (() => void) | void,
      deps: unknown[] | undefined
    ) => {
      const idx = hookStateRef.effectCursor++;
      const prev = hookEffects[idx];
      if (!prev || depsChanged(prev.deps, deps)) {
        hookStateRef.pendingEffects.push({ idx, effect, deps });
      }
    },
  };
});

vi.mock("@/lib/print-html-iframe", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/print-html-iframe")
  >("@/lib/print-html-iframe");
  return {
    ...actual,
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

import {
  usePrintShare,
  type UsePrintShareOptions,
  type UsePrintShareResult,
} from "@/lib/use-print-share";

function renderHook(options: UsePrintShareOptions): UsePrintShareResult {
  hookStateRef.stateCursor = 0;
  hookStateRef.refCursor = 0;
  hookStateRef.callbackCursor = 0;
  hookStateRef.effectCursor = 0;
  hookStateRef.pendingEffects = [];

  const result = usePrintShare(options);

  for (const pending of hookStateRef.pendingEffects) {
    const prevCleanup = hookEffects[pending.idx]?.cleanup;
    if (typeof prevCleanup === "function") {
      prevCleanup();
    }
    const nextCleanup = pending.effect();
    hookEffects[pending.idx] = { deps: pending.deps, cleanup: nextCleanup };
  }
  return result;
}

function unmountHook(): void {
  for (const rec of hookEffects) {
    if (typeof rec?.cleanup === "function") {
      rec.cleanup();
    }
  }
}

const PDF = () =>
  new File(["pdf"], "worksheet.pdf", { type: "application/pdf" });

const baseOpts: UsePrintShareOptions = {
  isOpen: true,
  isPrinting: false,
  resolvePayload: async () => ({ bodyHtml: "<p>sheet</p>", title: "ورقة" }),
  colorMode: "color",
  shareText: "الصف الأول — الدرس ١",
  shareKey: "sheet-a",
};

describe("usePrintShare", () => {
  beforeEach(() => {
    hookStates.length = 0;
    hookRefs.length = 0;
    hookCallbacks.length = 0;
    hookEffects.length = 0;
    vi.useFakeTimers();
    vi.stubGlobal("window", {});
    vi.stubGlobal("navigator", { share: vi.fn(), canShare: () => true });
    renderHtmlToPdfFileMock.mockReset();
    sharePrintPdfFileMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("prepares the PDF on the first tap, then shares the prepared file without regenerating", async () => {
    const pdfFile = PDF();
    renderHtmlToPdfFileMock.mockResolvedValue(pdfFile);
    sharePrintPdfFileMock.mockResolvedValue("shared");

    await renderHook(baseOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledWith({
      bodyHtml: "<p>sheet</p>",
      title: "ورقة",
      colorMode: "color",
      fontFamily: undefined,
    });
    expect(sharePrintPdfFileMock).not.toHaveBeenCalled();
    expect(renderHook(baseOpts).shareFeedback).toBe(
      "الملف جاهز — اضغط «مشاركة»"
    );

    await renderHook(baseOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(1);
    expect(sharePrintPdfFileMock).toHaveBeenCalledWith({
      title: "ورقة",
      text: "الصف الأول — الدرس ١",
      file: pdfFile,
    });
    expect(renderHook(baseOpts).isSharing).toBe(false);
    expect(renderHook(baseOpts).shareFeedback).toBe("تمت المشاركة ✓");

    vi.advanceTimersByTime(2499);
    expect(renderHook(baseOpts).shareFeedback).toBe("تمت المشاركة ✓");

    vi.advanceTimersByTime(1);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("reuses the prepared PDF for a second tap after a cancelled share", async () => {
    const pdfFile = PDF();
    renderHtmlToPdfFileMock.mockResolvedValue(pdfFile);
    sharePrintPdfFileMock.mockResolvedValue("cancelled");

    await renderHook(baseOpts).handleShare();
    await renderHook(baseOpts).handleShare();
    await renderHook(baseOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(1);
    expect(sharePrintPdfFileMock).toHaveBeenCalledTimes(2);
  });

  it("regenerates the PDF when the share key changes", async () => {
    const firstPdf = PDF();
    const secondPdf = new File(["pdf2"], "worksheet-2.pdf", {
      type: "application/pdf",
    });
    renderHtmlToPdfFileMock
      .mockResolvedValueOnce(firstPdf)
      .mockResolvedValueOnce(secondPdf);
    sharePrintPdfFileMock.mockResolvedValue("shared");

    await renderHook(baseOpts).handleShare();
    const changedOpts = { ...baseOpts, shareKey: "sheet-b" };
    await renderHook(changedOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(2);
    expect(sharePrintPdfFileMock).not.toHaveBeenCalled();

    await renderHook(changedOpts).handleShare();
    expect(sharePrintPdfFileMock).toHaveBeenCalledWith(
      expect.objectContaining({ file: secondPdf })
    );
  });

  it("regenerates the PDF when the colour mode changes", async () => {
    const colourPdf = PDF();
    const bwPdf = new File(["bw"], "worksheet-bw.pdf", {
      type: "application/pdf",
    });
    renderHtmlToPdfFileMock
      .mockResolvedValueOnce(colourPdf)
      .mockResolvedValueOnce(bwPdf);

    await renderHook(baseOpts).handleShare();
    const bwOpts = { ...baseOpts, colorMode: "bw" as const };
    await renderHook(bwOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(2);
    expect(renderHtmlToPdfFileMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ colorMode: "bw" })
    );
  });

  it("reports unsupported instantly without rendering a PDF", async () => {
    vi.stubGlobal("navigator", {});

    await renderHook(baseOpts).handleShare();

    expect(renderHtmlToPdfFileMock).not.toHaveBeenCalled();
    expect(renderHook(baseOpts).shareFeedback).toBe("المشاركة غير مدعومة هنا");

    vi.advanceTimersByTime(2999);
    expect(renderHook(baseOpts).shareFeedback).toBe("المشاركة غير مدعومة هنا");

    vi.advanceTimersByTime(1);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("shows 'المشاركة غير مدعومة هنا' when the prepared file is rejected by canShare", async () => {
    renderHtmlToPdfFileMock.mockResolvedValue(PDF());
    sharePrintPdfFileMock.mockResolvedValue("unsupported");

    await renderHook(baseOpts).handleShare();
    await renderHook(baseOpts).handleShare();

    expect(renderHook(baseOpts).shareFeedback).toBe("المشاركة غير مدعومة هنا");
  });

  it("shows 'تعذّرت المشاركة' when the share call fails for a reason other than cancellation", async () => {
    renderHtmlToPdfFileMock.mockResolvedValue(PDF());
    sharePrintPdfFileMock.mockResolvedValue("failed");

    await renderHook(baseOpts).handleShare();
    await renderHook(baseOpts).handleShare();

    expect(renderHook(baseOpts).isSharing).toBe(false);
    expect(renderHook(baseOpts).shareFeedback).toBe("تعذّرت المشاركة");

    vi.advanceTimersByTime(2500);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("shows 'تعذّر تجهيز المشاركة' when preparing the PDF fails", async () => {
    const failingOpts: UsePrintShareOptions = {
      ...baseOpts,
      resolvePayload: async () => {
        throw new Error("API error");
      },
    };

    await renderHook(failingOpts).handleShare();

    expect(renderHtmlToPdfFileMock).not.toHaveBeenCalled();
    expect(renderHook(failingOpts).isPreparingShare).toBe(false);
    expect(renderHook(failingOpts).shareFeedback).toBe("تعذّر تجهيز المشاركة");

    vi.advanceTimersByTime(3000);
    expect(renderHook(failingOpts).shareFeedback).toBeNull();
  });

  it("prevents execution when isPrinting === true or isSharing === true", async () => {
    const resolvePayload = vi.fn();
    renderHtmlToPdfFileMock.mockResolvedValue(PDF());
    sharePrintPdfFileMock.mockResolvedValue("shared");

    // 1. Blocked when isPrinting === true
    await renderHook({
      ...baseOpts,
      isPrinting: true,
      resolvePayload,
    }).handleShare();
    expect(resolvePayload).not.toHaveBeenCalled();

    // 2. Blocked when isSharing === true
    await renderHook(baseOpts).handleShare();

    let resolveShare!: (value: "shared") => void;
    sharePrintPdfFileMock.mockReturnValue(
      new Promise<"shared">((resolve) => {
        resolveShare = resolve;
      })
    );

    const firstPromise = renderHook(baseOpts).handleShare();
    const whileSharing = renderHook(baseOpts);
    expect(whileSharing.isSharing).toBe(true);

    await whileSharing.handleShare();
    expect(sharePrintPdfFileMock).toHaveBeenCalledTimes(1);

    resolveShare("shared");
    await firstPromise;
    expect(renderHook(baseOpts).isSharing).toBe(false);
  });

  it("cancels an earlier timer when showShareFeedback is called again before expiry", () => {
    const hook = renderHook(baseOpts);
    hook.showShareFeedback("رسالة أولى", 2500);
    expect(renderHook(baseOpts).shareFeedback).toBe("رسالة أولى");

    vi.advanceTimersByTime(2000);
    hook.showShareFeedback("رسالة ثانية", 2500);
    expect(renderHook(baseOpts).shareFeedback).toBe("رسالة ثانية");

    // Advance past when the first timer would have fired (500ms later -> total 2500ms)
    vi.advanceTimersByTime(600);
    expect(renderHook(baseOpts).shareFeedback).toBe("رسالة ثانية");

    // Advance remaining 1900ms for the second timer
    vi.advanceTimersByTime(1900);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("clears feedback and cancels pending timer when isOpen becomes false", () => {
    const hook = renderHook(baseOpts);
    hook.showShareFeedback("تمت المشاركة ✓", 2500);
    expect(renderHook(baseOpts).shareFeedback).toBe("تمت المشاركة ✓");
    expect(vi.getTimerCount()).toBe(1);

    renderHook({ ...baseOpts, isOpen: false });
    const afterEffectRerender = renderHook({ ...baseOpts, isOpen: false });
    expect(afterEffectRerender.shareFeedback).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("discards the prepared PDF when the dialog closes", async () => {
    renderHtmlToPdfFileMock.mockResolvedValue(PDF());
    sharePrintPdfFileMock.mockResolvedValue("shared");

    await renderHook(baseOpts).handleShare();
    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(1);

    renderHook({ ...baseOpts, isOpen: false });
    await renderHook(baseOpts).handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledTimes(2);
    expect(sharePrintPdfFileMock).not.toHaveBeenCalled();
  });

  it("clears pending timer on unmount", () => {
    const hook = renderHook(baseOpts);
    hook.showShareFeedback("تمت المشاركة ✓", 2500);
    expect(vi.getTimerCount()).toBe(1);

    unmountHook();
    expect(vi.getTimerCount()).toBe(0);
  });
});
