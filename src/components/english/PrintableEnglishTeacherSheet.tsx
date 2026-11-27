import React from "react";
import {
  CARD_TYPE_LABELS,
  MASTER_TAXONOMY,
  getAcquisitionLevel,
} from "@/curriculum/english-catalog";
import type { EnglishUnit } from "@/domain/english-types";

export interface PrintableEnglishTeacherSheetProps {
  unit: EnglishUnit;
}

/**
 * Printable A4 Teacher Sheet for a Spoken English unit (ADR-0021).
 * Renders all unit cards in sequence under `#<card-id>` anchors with
 * American English IPA, audio references, TPR/props, teaching notes,
 * and common mistakes.
 */
export function PrintableEnglishTeacherSheet({
  unit,
}: PrintableEnglishTeacherSheetProps): React.ReactElement {
  const level = getAcquisitionLevel(unit.level);

  return (
    <article
      dir="ltr"
      lang="en"
      data-english-teacher-sheet={unit.unit_id}
      className="a4-sheet english-a4-sheet mx-auto box-border bg-white px-7 py-6 text-left text-slate-900 shadow-sm print:px-0 print:py-0 print:shadow-none"
      style={{ width: "210mm" }}
    >
      <style>{`
        @page english-teacher-sheet {
          size: A4 portrait;
          margin: 12mm 12mm 14mm 12mm;
        }
      `}</style>

      {/* ── Sheet Header ── */}
      <header className="mb-5 border-b-2 border-amber-500 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 font-mono text-white">
                {unit.unit_id}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-950">
                {unit.level} · {level?.name ?? unit.level}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                Teacher Sheet · {unit.teacher_sheet_size}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                {MASTER_TAXONOMY.dialect}
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-950">
              {unit.title} — Teacher Sheet
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              QR-linked pronunciation, audio references, TPR &amp; prop setup,
              and pedagogical notes for all {unit.cards.length} Teaching Cards.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-right">
            <div className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
              Ages {MASTER_TAXONOMY.age_band}
            </div>
            <div className="text-sm font-black text-amber-700">
              {unit.cards.length} Cards
            </div>
          </div>
        </div>

        {/* Quick-jump anchor index */}
        <nav
          aria-label="Card anchors"
          className="no-print mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5"
        >
          {unit.cards.map((card) => (
            <a
              key={card.card_id}
              href={`#${card.card_id}`}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
            >
              #{card.card_id}
            </a>
          ))}
        </nav>
      </header>

      {/* ── Anchored Card Sections ── */}
      <div className="space-y-3.5">
        {unit.cards.map((card, index) => (
          <section
            key={card.card_id}
            id={card.card_id}
            data-teacher-card-id={card.card_id}
            aria-labelledby={`heading-${card.card_id}`}
            className="break-inside-avoid scroll-mt-20 rounded-xl border border-slate-200 bg-white p-3.5"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-extrabold text-white">
                  {String(index + 1).padStart(2, "0")} · {card.card_id}
                </span>
                <h2
                  id={`heading-${card.card_id}`}
                  className="text-sm font-black text-slate-900"
                >
                  {card.back.target_vocabulary.join(" · ")}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                  {CARD_TYPE_LABELS[card.card_type]}
                </span>
                <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                  {card.teacher_sheet.audio_ref}
                </code>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed sm:grid-cols-2">
              <div className="rounded-lg bg-amber-50/70 px-3 py-2">
                <div className="text-[10px] font-extrabold tracking-wide text-amber-800 uppercase">
                  American English IPA
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                  {card.teacher_sheet.ipa_american}
                </div>
              </div>

              <div className="rounded-lg bg-sky-50/70 px-3 py-2">
                <div className="text-[10px] font-extrabold tracking-wide text-sky-800 uppercase">
                  TPR &amp; Props
                </div>
                <div className="mt-0.5 font-medium text-slate-800">
                  {card.teacher_sheet.tpr_and_props}
                </div>
              </div>

              <div className="rounded-lg bg-emerald-50/70 px-3 py-2">
                <div className="text-[10px] font-extrabold tracking-wide text-emerald-800 uppercase">
                  Teaching Notes
                </div>
                <div className="mt-0.5 font-medium text-slate-800">
                  {card.teacher_sheet.teaching_notes}
                </div>
              </div>

              <div className="rounded-lg bg-rose-50/70 px-3 py-2">
                <div className="text-[10px] font-extrabold tracking-wide text-rose-800 uppercase">
                  Common Mistakes
                </div>
                <div className="mt-0.5 font-medium text-slate-800">
                  {card.teacher_sheet.common_mistakes}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
