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

vi.mock("@/lib/share-print", () => ({
  sharePrintPdfFile: sharePrintPdfFileMock,
}));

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

describe("usePrintShare", () => {
  beforeEach(() => {
    hookStates.length = 0;
    hookRefs.length = 0;
    hookCallbacks.length = 0;
    hookEffects.length = 0;
    vi.useFakeTimers();
    vi.stubGlobal("window", {});
    renderHtmlToPdfFileMock.mockReset();
    sharePrintPdfFileMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("shares PDF with colorMode, fontFamily, and shareText and clears 'تمت المشاركة ✓' after 2500ms", async () => {
    const pdfFile = new File(["pdf"], "worksheet.pdf", {
      type: "application/pdf",
    });
    renderHtmlToPdfFileMock.mockResolvedValue(pdfFile);
    sharePrintPdfFileMock.mockResolvedValue("shared");

    const baseOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => ({ bodyHtml: "<p>sheet</p>", title: "ورقة" }),
      colorMode: "bw",
      fontFamily: "amiri",
      shareText: "الصف الأول — الدرس ١",
    };

    const hook = renderHook(baseOpts);
    await hook.handleShare();

    expect(renderHtmlToPdfFileMock).toHaveBeenCalledWith({
      bodyHtml: "<p>sheet</p>",
      title: "ورقة",
      colorMode: "bw",
      fontFamily: "amiri",
    });
    expect(sharePrintPdfFileMock).toHaveBeenCalledWith({
      title: "ورقة",
      text: "الصف الأول — الدرس ١",
      file: pdfFile,
    });

    const afterShare = renderHook(baseOpts);
    expect(afterShare.isSharing).toBe(false);
    expect(afterShare.shareFeedback).toBe("تمت المشاركة ✓");

    vi.advanceTimersByTime(2499);
    expect(renderHook(baseOpts).shareFeedback).toBe("تمت المشاركة ✓");

    vi.advanceTimersByTime(1);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("shows 'المشاركة غير مدعومة هنا' for 3000ms when result is unsupported", async () => {
    renderHtmlToPdfFileMock.mockResolvedValue(
      new File(["pdf"], "sheet.pdf", { type: "application/pdf" })
    );
    sharePrintPdfFileMock.mockResolvedValue("unsupported");

    const baseOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => ({ bodyHtml: "<p>sheet</p>", title: "ورقة" }),
      colorMode: "color",
      shareText: "نص المشاركة",
    };

    await renderHook(baseOpts).handleShare();
    expect(renderHook(baseOpts).shareFeedback).toBe("المشاركة غير مدعومة هنا");

    vi.advanceTimersByTime(2999);
    expect(renderHook(baseOpts).shareFeedback).toBe("المشاركة غير مدعومة هنا");

    vi.advanceTimersByTime(1);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("shows 'تعذّرت المشاركة' and resets isSharing to false on failure", async () => {
    const baseOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => {
        throw new Error("API error");
      },
      colorMode: "color",
      shareText: "نص المشاركة",
    };

    await renderHook(baseOpts).handleShare();
    const afterError = renderHook(baseOpts);
    expect(afterError.isSharing).toBe(false);
    expect(afterError.shareFeedback).toBe("تعذّرت المشاركة");

    vi.advanceTimersByTime(2500);
    expect(renderHook(baseOpts).shareFeedback).toBeNull();
  });

  it("prevents execution when isPrinting === true or isSharing === true", async () => {
    const resolvePayload = vi.fn();

    // 1. Blocked when isPrinting === true
    await renderHook({
      isOpen: true,
      isPrinting: true,
      resolvePayload,
      colorMode: "color",
      shareText: "نص",
    }).handleShare();
    expect(resolvePayload).not.toHaveBeenCalled();

    // 2. Blocked when isSharing === true
    let resolveDeferred!: (val: { bodyHtml: string; title: string }) => void;
    const deferredResolvePayload = vi.fn(
      () =>
        new Promise<{ bodyHtml: string; title: string }>((resolve) => {
          resolveDeferred = resolve;
        })
    );
    renderHtmlToPdfFileMock.mockResolvedValue(
      new File(["pdf"], "sheet.pdf", { type: "application/pdf" })
    );
    sharePrintPdfFileMock.mockResolvedValue("shared");

    const opts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: deferredResolvePayload,
      colorMode: "color",
      shareText: "نص",
    };
    const firstPromise = renderHook(opts).handleShare();

    const whileSharing = renderHook(opts);
    expect(whileSharing.isSharing).toBe(true);
    await whileSharing.handleShare();
    expect(deferredResolvePayload).toHaveBeenCalledTimes(1);

    resolveDeferred({ bodyHtml: "<p>ok</p>", title: "t" });
    await firstPromise;
    expect(renderHook(opts).isSharing).toBe(false);
  });

  it("cancels an earlier timer when showShareFeedback is called again before expiry", () => {
    const baseOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => ({ bodyHtml: "", title: "" }),
      colorMode: "color",
      shareText: "نص",
    };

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
    const openOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => ({ bodyHtml: "", title: "" }),
      colorMode: "color",
      shareText: "نص",
    };

    const hook = renderHook(openOpts);
    hook.showShareFeedback("تمت المشاركة ✓", 2500);
    expect(renderHook(openOpts).shareFeedback).toBe("تمت المشاركة ✓");
    expect(vi.getTimerCount()).toBe(1);

    renderHook({ ...openOpts, isOpen: false });
    const afterEffectRerender = renderHook({ ...openOpts, isOpen: false });
    expect(afterEffectRerender.shareFeedback).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clears pending timer on unmount", () => {
    const openOpts: UsePrintShareOptions = {
      isOpen: true,
      isPrinting: false,
      resolvePayload: async () => ({ bodyHtml: "", title: "" }),
      colorMode: "color",
      shareText: "نص",
    };

    const hook = renderHook(openOpts);
    hook.showShareFeedback("تمت المشاركة ✓", 2500);
    expect(vi.getTimerCount()).toBe(1);

    unmountHook();
    expect(vi.getTimerCount()).toBe(0);
  });
});
