"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PrinterIcon } from "@/components/studio/icons";
import {
  EnglishTeacherSheetPrintModal,
  type EnglishPrintLayout,
  type TeacherSheetPrintMode,
} from "@/components/english/EnglishTeacherSheetPrintModal";
import type { EnglishUnit } from "@/domain/english-types";

export interface EnglishTeacherSheetToolbarProps {
  unit: EnglishUnit;
  defaultLayout?: EnglishPrintLayout;
  buttonLabelAr?: string;
  showViewModeToggle?: boolean;
  teacherSheetMode?: TeacherSheetPrintMode;
}

export function EnglishTeacherSheetToolbar({
  unit,
  defaultLayout = "teacher-sheet",
  buttonLabelAr = "طباعة / PDF",
  showViewModeToggle = false,
  teacherSheetMode = "full",
}: EnglishTeacherSheetToolbarProps): React.ReactElement {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const baseHref = `/english/unit/${unit.unit_id}/teacher-sheet`;

  return (
    <>
      {showViewModeToggle && (
        <nav
          aria-label="نطاق عرض دليل المعلمة"
          className="inline-flex items-center rounded-full border border-slate-900/10 bg-white p-0.5 text-xs font-bold shadow-2xs"
        >
          <Link
            href={baseHref}
            data-teacher-sheet-mode-toggle="full"
            aria-current={teacherSheetMode === "full" ? "page" : undefined}
            className={`rounded-full px-3 py-1 transition ${
              teacherSheetMode === "full"
                ? "bg-amber-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            الدليل الكامل
          </Link>
          <Link
            href={`${baseHref}?mode=dashboard`}
            data-teacher-sheet-mode-toggle="dashboard"
            aria-current={teacherSheetMode === "dashboard" ? "page" : undefined}
            className={`rounded-full px-3 py-1 transition ${
              teacherSheetMode === "dashboard"
                ? "bg-amber-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            صفحة ١ فقط (لوحة الوحدة)
          </Link>
        </nav>
      )}

      <button
        type="button"
        data-english-print-button="true"
        data-unit-id={unit.unit_id}
        onClick={() => setIsPrintModalOpen(true)}
        aria-expanded={isPrintModalOpen}
        className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-700"
      >
        <PrinterIcon size={15} />
        <span>{buttonLabelAr}</span>
      </button>

      <EnglishTeacherSheetPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        unit={unit}
        defaultLayout={defaultLayout}
        defaultTeacherSheetMode={teacherSheetMode}
      />
    </>
  );
}
