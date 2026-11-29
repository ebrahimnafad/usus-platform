"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  renderHtmlToPdfFile,
  type PrintColorMode,
  type PrintFontId,
} from "@/lib/print-html-iframe";
import { sharePrintPdfFile } from "@/lib/share-print";

export interface UsePrintShareOptions {
  isOpen: boolean;
  isPrinting: boolean;
  resolvePayload: () => Promise<{ bodyHtml: string; title: string }>;
  colorMode: PrintColorMode;
  fontFamily?: PrintFontId;
  shareText: string;
}

export interface UsePrintShareResult {
  isSharing: boolean;
  shareFeedback: string | null;
  showShareFeedback: (message: string, durationMs?: number) => void;
  handleShare: () => Promise<void>;
}

/**
 * Shared hook for rendering printable HTML to a PDF file, invoking Web Share,
 * and managing transient feedback banners with safe timer cleanup.
 */
export function usePrintShare({
  isOpen,
  isPrinting,
  resolvePayload,
  colorMode,
  fontFamily,
  shareText,
}: UsePrintShareOptions): UsePrintShareResult {
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    }
  }, [isOpen, clearFeedbackTimer]);

  useEffect(() => {
    return () => {
      clearFeedbackTimer();
    };
  }, [clearFeedbackTimer]);

  const handleShare = async () => {
    if (isPrinting || isSharing || typeof window === "undefined") return;
    setIsSharing(true);
    try {
      const { bodyHtml, title } = await resolvePayload();
      const pdfFile = await renderHtmlToPdfFile({
        bodyHtml,
        title,
        colorMode,
        fontFamily,
      });
      const result = await sharePrintPdfFile({
        title,
        text: shareText,
        file: pdfFile,
      });
      if (result === "shared") {
        showShareFeedback("تمت المشاركة ✓", 2500);
      } else if (result === "unsupported") {
        showShareFeedback("المشاركة غير مدعومة هنا", 3000);
      }
    } catch {
      showShareFeedback("تعذّرت المشاركة", 2500);
    } finally {
      setIsSharing(false);
    }
  };

  return {
    isSharing,
    shareFeedback,
    showShareFeedback,
    handleShare,
  };
}
