"use client";

import React, { useEffect, useState } from "react";
import type { EnglishUnit } from "@/domain/english-types";
import { printHtmlInIframe } from "@/lib/print-html-iframe";
import { fetchPrintHtml } from "@/lib/fetch-print-html";
import { usePrintPrefs } from "@/lib/use-print-prefs";
import { usePrintShare } from "@/lib/use-print-share";
import { formatEasternNumber } from "@/lib/numerals";
import { PrintDialogShell } from "@/components/print/PrintDialogShell";

export type EnglishPrintLayout =
  "teacher-sheet" | "cards-2up-fold" | "cards-4up-a6";

interface LayoutMeta {
  id: EnglishPrintLayout;
  labelAr: string;
  descriptionAr: string;
  modalTitleAr: string;
  shareText: (unit: EnglishUnit) => string;
  subtitleAr: (unit: EnglishUnit) => string;
}

const LAYOUT_OPTIONS: readonly LayoutMeta[] = [
  {
    id: "cards-2up-fold",
    labelAr: "بطاقات للطي (٢ في الصفحة)",
    descriptionAr: "وجه واحد: اطوِ واقصص لتطابق تام",
    modalTitleAr: "طباعة بطاقات التدريس",
    shareText: (unit) =>
      `${unit.unit_id}: ${unit.title} — 2-up A6 Fold-and-Cut Cards`,
    subtitleAr: (unit) => {
      const cardsAr = formatEasternNumber(unit.cards.length);
      const sheetsAr = formatEasternNumber(Math.ceil(unit.cards.length / 2));
      return `${unit.unit_id} — ${unit.title} (${cardsAr} بطاقة · ${sheetsAr} صفحات وجه واحد للطي والقص)`;
    },
  },
  {
    id: "cards-4up-a6",
    labelAr: "بطاقات مزدوجة (٤ في الصفحة)",
    descriptionAr: "للطابعات ذات الوجهين (Duplex)",
    modalTitleAr: "طباعة بطاقات التدريس",
    shareText: (unit) =>
      `${unit.unit_id}: ${unit.title} — 4-up A6 Teaching Cards`,
    subtitleAr: (unit) => {
      const cardsAr = formatEasternNumber(unit.cards.length);
      const sheetsAr = formatEasternNumber(Math.ceil(unit.cards.length / 4));
      return `${unit.unit_id} — ${unit.title} (${cardsAr} بطاقة · ${sheetsAr} أمام + ${sheetsAr} خلف)`;
    },
  },
  {
    id: "teacher-sheet",
    labelAr: "دليل المعلمة",
    descriptionAr: "الدليل الكامل · النطق والملاحظات والروابط",
    modalTitleAr: "طباعة دليل المعلمة",
    shareText: (unit) => `${unit.unit_id}: ${unit.title} — Teacher Sheet`,
    subtitleAr: (unit) =>
      `${unit.unit_id} — ${unit.title} (${formatEasternNumber(unit.cards.length)} بطاقات)`,
  },
];

const LAYOUT_META_BY_ID: Record<EnglishPrintLayout, LayoutMeta> =
  Object.fromEntries(
    LAYOUT_OPTIONS.map((option) => [option.id, option])
  ) as Record<EnglishPrintLayout, LayoutMeta>;

export interface EnglishTeacherSheetPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: EnglishUnit;
  defaultLayout?: EnglishPrintLayout;
}

export function EnglishTeacherSheetPrintModal({
  isOpen,
  onClose,
  unit,
  defaultLayout = "cards-2up-fold",
}: EnglishTeacherSheetPrintModalProps): React.ReactElement | null {
  const [layout, setLayout] = useState<EnglishPrintLayout>(defaultLayout);
  const { colorMode, setColorMode } = usePrintPrefs();
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLayout(defaultLayout);
    }
  }, [isOpen, defaultLayout]);

  const resolvePrintablePayload = async (): Promise<{
    bodyHtml: string;
    title: string;
  }> => {
    const params = new URLSearchParams({
      unit: unit.unit_id,
      layout,
    });
    if (typeof window !== "undefined" && window.location?.origin) {
      params.set("origin", window.location.origin);
    }
    return fetchPrintHtml("/api/english-print-html", params);
  };

  const {
    isSharing,
    isPreparingShare,
    shareFeedback,
    showShareFeedback,
    handleShare,
  } = usePrintShare({
    isOpen,
    isPrinting,
    resolvePayload: resolvePrintablePayload,
    colorMode,
    shareText: LAYOUT_META_BY_ID[layout].shareText(unit),
    shareKey: layout,
  });

  if (!isOpen) return null;

  const handlePrint = async () => {
    if (isPrinting || isSharing) return;
    setIsPrinting(true);
    try {
      const { bodyHtml, title } = await resolvePrintablePayload();
      await printHtmlInIframe({
        bodyHtml,
        title,
        colorMode,
      });
      onClose();
    } catch {
      showShareFeedback("تعذّرت الطباعة");
    } finally {
      setIsPrinting(false);
    }
  };

  const activeMeta = LAYOUT_META_BY_ID[layout];

  return (
    <PrintDialogShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="english-print-modal-title"
      titleAr={activeMeta.modalTitleAr}
      subtitleAr={activeMeta.subtitleAr(unit)}
      accentHex="#d97706"
      isPrinting={isPrinting}
      printingLabelAr="جارٍ التجهيز..."
      onConfirm={handlePrint}
      onShare={handleShare}
      isSharing={isSharing}
      isPreparingShare={isPreparingShare}
      shareFeedbackAr={shareFeedback}
      dialogDataAttr="data-english-print-modal"
      confirmDataAttr="data-english-print-confirm"
      shareDataAttr="data-english-print-share"
    >
      <fieldset className="space-y-2">
        <legend className="text-xs font-extrabold text-slate-700">
          نوع المستند
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {LAYOUT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              data-english-print-layout={option.id}
              aria-pressed={layout === option.id}
              onClick={() => setLayout(option.id)}
              className={`rounded-xl border px-3 py-2.5 text-right transition-all ${
                layout === option.id
                  ? "border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="text-xs font-extrabold">{option.labelAr}</div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                {option.descriptionAr}
              </div>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-xs font-extrabold text-slate-700">
          وضع الألوان
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-english-print-color="color"
            aria-pressed={colorMode === "color"}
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
            aria-pressed={colorMode === "bw"}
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
