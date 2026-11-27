"use client";

import React, { useState } from "react";
import { PrinterIcon } from "@/components/studio/icons";
import { EnglishTeacherSheetPrintModal } from "@/components/english/EnglishTeacherSheetPrintModal";
import type { EnglishUnit } from "@/domain/english-types";

export interface EnglishTeacherSheetToolbarProps {
  unit: EnglishUnit;
}

export function EnglishTeacherSheetToolbar({
  unit,
}: EnglishTeacherSheetToolbarProps): React.ReactElement {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-english-print-button="true"
        data-unit-id={unit.unit_id}
        onClick={() => setIsPrintModalOpen(true)}
        aria-expanded={isPrintModalOpen}
        className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-700"
      >
        <PrinterIcon size={15} />
        <span>طباعة / PDF</span>
      </button>

      <EnglishTeacherSheetPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        unit={unit}
      />
    </>
  );
}
