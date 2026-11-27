"use client";

import React, { useState } from "react";
import type { EnglishUnit } from "@/domain/english-types";
import {
  printHtmlInIframe,
  renderHtmlToPdfFile,
} from "@/lib/print-html-iframe";
import { sharePrintPdfFile } from "@/lib/share-print";
import { usePrintPrefs } from "@/lib/use-print-prefs";
import { PrintDialogShell } from "@/components/print/PrintDialogShell";

export interface EnglishTeacherSheetPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: EnglishUnit;
}

export function EnglishTeacherSheetPrintModal({
  isOpen,
  onClose,
  unit,
}: EnglishTeacherSheetPrintModalProps): React.ReactElement | null {
  const { colorMode, setColorMode } = usePrintPrefs();
  const [isPrinting, setIsPrinting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const showShareFeedback = (message: string, durationMs = 2500) => {
    setShareFeedback(message);
    setTimeout(() => setShareFeedback(null), durationMs);
  };

  const resolvePrintablePayload = async (): Promise<{
    bodyHtml: string;
    title: string;
  }> => {
    const params = new URLSearchParams({ unit: unit.unit_id });
    const response = await fetch(
      `/api/english-print-html?${params.toString()}`
    );
    if (!response.ok) {
      throw new Error(`Print HTML request failed (${response.status})`);
    }
    const data = (await response.json()) as { html: string; title: string };
    return { bodyHtml: data.html, title: data.title };
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const { bodyHtml, title } = await resolvePrintablePayload();
      await printHtmlInIframe({
        bodyHtml,
        title,
        colorMode,
      });
      onClose();
    } finally {
      setIsPrinting(false);
    }
  };

  const handleShare = async () => {
    if (isSharing || typeof window === "undefined") return;
    setIsSharing(true);
    try {
      const { bodyHtml, title } = await resolvePrintablePayload();
      const pdfFile = await renderHtmlToPdfFile({
        bodyHtml,
        title,
        colorMode,
      });
      const result = await sharePrintPdfFile({
        title,
        text: `${unit.unit_id}: ${unit.title} — Teacher Sheet`,
        file: pdfFile,
      });
      if (result === "shared") {
        showShareFeedback("تمت المشاركة ✓");
      } else if (result === "unsupported") {
        showShareFeedback("المشاركة غير مدعومة هنا", 3000);
      }
    } catch {
      showShareFeedback("تعذّرت المشاركة");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <PrintDialogShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="english-print-modal-title"
      titleAr="طباعة ورقة المعلمة"
      subtitleAr={`${unit.unit_id} — ${unit.title} (${unit.cards.length} بطاقات)`}
      accentHex="#d97706"
      isPrinting={isPrinting}
      printingLabelAr="جارٍ التجهيز..."
      onConfirm={handlePrint}
      onShare={handleShare}
      isSharing={isSharing}
      shareFeedbackAr={shareFeedback}
      dialogDataAttr="data-english-print-modal"
      confirmDataAttr="data-english-print-confirm"
      shareDataAttr="data-english-print-share"
    >
      <fieldset className="space-y-2">
        <legend className="text-xs font-extrabold text-slate-700">
          وضع الألوان
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-english-print-color="color"
            onClick={() => setColorMode("color")}
            className={`rounded-xl border px-3 py-2.5 text-right transition-all ${
              colorMode === "color"
                ? "border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="text-xs font-extrabold">ملوّن</div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500">
              ألوان كاملة واضحة
            </div>
          </button>
          <button
            type="button"
            data-english-print-color="bw"
            onClick={() => setColorMode("bw")}
            className={`rounded-xl border px-3 py-2.5 text-right transition-all ${
              colorMode === "bw"
                ? "border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <div className="text-xs font-extrabold">أبيض وأسود</div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500">
              توفير الحبر للطباعة
            </div>
          </button>
        </div>
      </fieldset>
    </PrintDialogShell>
  );
}
