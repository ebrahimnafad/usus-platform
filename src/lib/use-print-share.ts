"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  renderHtmlToPdfFile,
  type PrintColorMode,
  type PrintFontId,
} from "@/lib/print-html-iframe";
import { isPdfFileShareSupported, sharePrintPdfFile } from "@/lib/share-print";

export interface UsePrintShareOptions {
  isOpen: boolean;
  isPrinting: boolean;
  resolvePayload: () => Promise<{ bodyHtml: string; title: string }>;
  colorMode: PrintColorMode;
  fontFamily?: PrintFontId;
  shareText: string;
  /**
   * Identifies the printable payload currently configured in the dialog.
   * When it changes, a previously prepared PDF is discarded.
   */
  shareKey: string;
}

export interface UsePrintShareResult {
  isSharing: boolean;
  isPreparingShare: boolean;
  shareFeedback: string | null;
  showShareFeedback: (message: string, durationMs?: number) => void;
  handleShare: () => Promise<void>;
}

interface PreparedShare {
  key: string;
  title: string;
  file: File;
}

const READY_FEEDBACK = "الملف جاهز — اضغط «مشاركة»";
const PREPARE_FAILED_FEEDBACK = "تعذّر تجهيز المشاركة";
const SHARE_FAILED_FEEDBACK = "تعذّرت المشاركة";

/**
 * Shared hook for preparing a printable PDF and invoking Web Share.
 *
 * `navigator.share` only works during transient user activation (~5s), while
 * rendering the PDF takes seconds. So the PDF is prepared on demand, cached per
 * `shareKey`, and the actual share call is made synchronously from the tap that
 * follows — never after an `await`.
 */
export function usePrintShare({
  isOpen,
  isPrinting,
  resolvePayload,
  colorMode,
  fontFamily,
  shareText,
  shareKey,
}: UsePrintShareOptions): UsePrintShareResult {
  const [isSharing, setIsSharing] = useState(false);
  const [isPreparingShare, setIsPreparingShare] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preparedRef = useRef<PreparedShare | null>(null);
  const prepareTokenRef = useRef(0);
  // Color mode and font change the rendered PDF, so they participate in the key.
  const effectiveShareKey = `${shareKey}|${colorMode}|${fontFamily ?? ""}`;
  const latestRef = useRef({
    resolvePayload,
    colorMode,
    fontFamily,
    shareKey: effectiveShareKey,
  });

  latestRef.current = {
    resolvePayload,
    colorMode,
    fontFamily,
    shareKey: effectiveShareKey,
  };

  const clearFeedbackTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showShareFeedback = useCallback(
    (message: string, durationMs = 2500) => {
      clearFeedbackTimer();
      setShareFeedback(message);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setShareFeedback(null);
      }, durationMs);
    },
    [clearFeedbackTimer]
  );

  useEffect(() => {
    if (!isOpen) {
      clearFeedbackTimer();
      setShareFeedback(null);
      preparedRef.current = null;
      prepareTokenRef.current += 1;
      setIsPreparingShare(false);
    }
  }, [isOpen, clearFeedbackTimer]);

  useEffect(() => {
    return () => {
      clearFeedbackTimer();
      prepareTokenRef.current += 1;
    };
  }, [clearFeedbackTimer]);

  const prepareShare = useCallback(async (): Promise<PreparedShare | null> => {
    const key = latestRef.current.shareKey;
    const existing = preparedRef.current;
    if (existing?.key === key) return existing;

    const token = ++prepareTokenRef.current;
    setIsPreparingShare(true);
    try {
      const {
        resolvePayload: resolve,
        colorMode: currentColorMode,
        fontFamily: currentFontFamily,
      } = latestRef.current;
      const { bodyHtml, title } = await resolve();
      const file = await renderHtmlToPdfFile({
        bodyHtml,
        title,
        colorMode: currentColorMode,
        fontFamily: currentFontFamily,
      });
      if (token !== prepareTokenRef.current) return null;
      const prepared = { key, title, file };
      preparedRef.current = prepared;
      return prepared;
    } catch {
      if (token === prepareTokenRef.current) {
        preparedRef.current = null;
        showShareFeedback(PREPARE_FAILED_FEEDBACK, 3000);
      }
      return null;
    } finally {
      if (token === prepareTokenRef.current) {
        setIsPreparingShare(false);
      }
    }
  }, [showShareFeedback]);

  const handleShare = async () => {
    if (isPrinting || isSharing || isPreparingShare) return;
    if (typeof window === "undefined") return;

    if (!isPdfFileShareSupported()) {
      showShareFeedback("المشاركة غير مدعومة هنا", 3000);
      return;
    }

    const prepared = preparedRef.current;
    if (!prepared || prepared.key !== latestRef.current.shareKey) {
      // First tap: render the PDF. Sharing it now would happen outside the
      // activation window, so ask the teacher to tap once more when it is ready.
      const next = await prepareShare();
      if (next) showShareFeedback(READY_FEEDBACK, 4000);
      return;
    }

    setIsSharing(true);
    try {
      // No `await` before this call: `navigator.share` runs inside the tap's
      // transient activation window with the already-prepared file.
      const result = await sharePrintPdfFile({
        title: prepared.title,
        text: shareText,
        file: prepared.file,
      });
      if (result === "shared") {
        showShareFeedback("تمت المشاركة ✓", 2500);
      } else if (result === "unsupported") {
        showShareFeedback("المشاركة غير مدعومة هنا", 3000);
      } else if (result === "failed") {
        showShareFeedback(SHARE_FAILED_FEEDBACK, 2500);
      }
    } catch {
      showShareFeedback(SHARE_FAILED_FEEDBACK, 2500);
    } finally {
      setIsSharing(false);
    }
  };

  return {
    isSharing,
    isPreparingShare,
    shareFeedback,
    showShareFeedback,
    handleShare,
  };
}
