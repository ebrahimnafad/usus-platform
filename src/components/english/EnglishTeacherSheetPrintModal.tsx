"use client";

import React, { useEffect, useState } from "react";
import type { EnglishUnit } from "@/domain/english-types";
import {
  printHtmlInIframe,
  renderHtmlToPdfFile,
} from "@/lib/print-html-iframe";
import { sharePrintPdfFile } from "@/lib/share-print";
import { usePrintPrefs } from "@/lib/use-print-prefs";
import { formatEasternNumber } from "@/lib/numerals";
import { PrintDialogShell } from "@/components/print/PrintDialogShell";

export type EnglishPrintLayout =
  "teacher-sheet" | "cards-2up-fold" | "cards-4up-a6";

export type TeacherSheetPrintMode = "full" | "dashboard";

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
    labelAr: "ورقة المعلمة",
    descriptionAr: "النطق والملاحظات والروابط",
    modalTitleAr: "طباعة ورقة المعلمة",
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
  defaultTeacherSheetMode?: TeacherSheetPrintMode;
}

export function EnglishTeacherSheetPrintModal({
  isOpen,
  onClose,
  unit,
  defaultLayout = "cards-2up-fold",
  defaultTeacherSheetMode = "full",
}: EnglishTeacherSheetPrintModalProps): React.ReactElement | null {
  const [layout, setLayout] = useState<EnglishPrintLayout>(defaultLayout);
  const [teacherSheetMode, setTeacherSheetMode] =
    useState<TeacherSheetPrintMode>(defaultTeacherSheetMode);
  const { colorMode, setColorMode } = usePrintPrefs();
  const [isPrinting, setIsPrinting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTeacherSheetMode(defaultTeacherSheetMode);
    }
  }, [isOpen, defaultTeacherSheetMode]);

  if (!isOpen) return null;

  const showShareFeedback = (message: string, durationMs = 2500) => {
    setShareFeedback(message);
    setTimeout(() => setShareFeedback(null), durationMs);
  };

  const resolvePrintablePayload = async (): Promise<{
    bodyHtml: string;
    title: string;
  }> => {
    const params = new URLSearchParams({
      unit: unit.unit_id,
      layout,
    });
    if (layout === "teacher-sheet" && teacherSheetMode === "dashboard") {
      params.set("mode", "dashboard");
    }
    if (typeof window !== "undefined" && window.location?.origin) {
      params.set("origin", window.location.origin);
    }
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
      const activeMeta = LAYOUT_META_BY_ID[layout];
      const result = await sharePrintPdfFile({
        title,
        text: activeMeta.shareText(unit),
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

      {layout === "teacher-sheet" && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-extrabold text-slate-700">
            نطاق دليل المعلمة
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-english-print-sheet-mode="full"
              aria-pressed={teacherSheetMode === "full"}
              onClick={() => setTeacherSheetMode("full")}
              className={`rounded-xl border px-3 py-2.5 text-right transition-all ${
                teacherSheetMode === "full"
                  ? "border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="text-xs font-extrabold">الدليل الكامل</div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                جميع الصفحات والبطاقات
              </div>
            </button>
            <button
              type="button"
              data-english-print-sheet-mode="dashboard"
              aria-pressed={teacherSheetMode === "dashboard"}
              onClick={() => setTeacherSheetMode("dashboard")}
              className={`rounded-xl border px-3 py-2.5 text-right transition-all ${
                teacherSheetMode === "dashboard"
                  ? "border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="text-xs font-extrabold">
                صفحة ١ فقط (لوحة الوحدة)
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                توزيع الجلسات وصندوق الوسائل
              </div>
            </button>
          </div>
        </fieldset>
      )}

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
