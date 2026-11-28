import React from "react";
import {
  CARD_TYPE_LABELS,
  MASTER_TAXONOMY,
  getAcquisitionLevel,
  resolveCardTaxonomyLinks,
} from "@/curriculum/english-catalog";
import type {
  EnglishUnit,
  TaxonomyItem,
  TeachingCard,
} from "@/domain/english-types";

export interface PrintableEnglishTeacherSheetProps {
  unit: EnglishUnit;
  /**
   * Optional interactive audio player renderer injected by the page route so
   * PrintableEnglishTeacherSheet stays Server-only for /api/english-print-html.
   */
  renderCardAudio?: (card: TeachingCard) => React.ReactNode;
}

const PEDAGOGICAL_FIELD_GROUPS: ReadonlyArray<{
  key: "tpr_and_props" | "teaching_notes" | "common_mistakes";
  label: string;
  boxClass: string;
  labelClass: string;
}> = [
  {
    key: "tpr_and_props",
    label: "TPR & Props · الحركة والوسائل",
    boxClass: "bg-sky-50/70",
    labelClass: "text-sky-800",
  },
  {
    key: "teaching_notes",
    label: "Teaching Notes · ملاحظات التدريس",
    boxClass: "bg-emerald-50/70",
    labelClass: "text-emerald-800",
  },
  {
    key: "common_mistakes",
    label: "Common Mistakes · أخطاء شائعة",
    boxClass: "bg-rose-50/70",
    labelClass: "text-rose-800",
  },
];

const TAXONOMY_LINK_GROUPS: ReadonlyArray<{
  key: "prerequisites" | "linked_structures" | "expands_to";
  label: string;
  pillClass: string;
}> = [
  {
    key: "prerequisites",
    label: "Prerequisites",
    pillClass: "border-slate-200 bg-slate-100 text-slate-800",
  },
  {
    key: "linked_structures",
    label: "Linked Structures",
    pillClass: "border-amber-200 bg-amber-50 text-amber-900",
  },
  {
    key: "expands_to",
    label: "Expands To",
    pillClass: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
];

/**
 * Printable A4 Teacher Sheet for a Spoken English unit (ADR-0021).
 * Renders all unit cards in sequence under `#<card-id>` anchors with
 * American English IPA, audio references, TPR/props, teaching notes,
 * and common mistakes.
 */
export function PrintableEnglishTeacherSheet({
  unit,
  renderCardAudio,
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

      {/* ── Unit Pacing & Spiral Review ── */}
      {unit.pacing && unit.pacing.length > 0 && (
        <section
          data-unit-pacing="true"
          aria-labelledby="unit-pacing-heading"
          className="mb-5 break-inside-avoid rounded-xl border border-amber-200 bg-amber-50/40 p-3.5"
        >
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-amber-200/70 pb-2">
            <h2
              id="unit-pacing-heading"
              className="text-sm font-black tracking-tight text-slate-900"
            >
              Unit Pacing &amp; Spiral Review
            </h2>
            <span
              dir="rtl"
              lang="ar"
              className="text-xs font-bold text-amber-900"
            >
              توزيع جلسات الوحدة والمراجعة الحلزونية ({unit.pacing.length}{" "}
              جلسات)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {unit.pacing.map((session) => (
              <div
                key={session.session}
                className="rounded-lg border border-amber-200/80 bg-white p-2.5 text-xs"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                    S{session.session}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-bold text-slate-900"
                  >
                    {session.title_ar}
                  </span>
                </div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  {session.title}
                </div>
                <div className="mb-1 flex flex-wrap items-center gap-1">
                  <span className="text-[10px] font-extrabold text-slate-600 uppercase">
                    New:
                  </span>
                  {session.new_card_ids.map((id) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-amber-600"
                    >
                      {id}
                    </a>
                  ))}
                </div>
                <div className="mb-1.5 flex flex-wrap items-center gap-1">
                  <span className="text-[10px] font-extrabold text-amber-800 uppercase">
                    Review:
                  </span>
                  {session.review_card_ids.length > 0 ? (
                    session.review_card_ids.map((id) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900 hover:bg-amber-100"
                      >
                        {id}
                      </a>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400">—</span>
                  )}
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-right text-[11px] leading-snug text-slate-700"
                >
                  {session.focus_ar}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Anchored Card Sections ── */}
      <div className="space-y-3.5">
        {unit.cards.map((card, index) => {
          const taxonomyLinks = resolveCardTaxonomyLinks(card);
          const hasTaxonomyLinks = TAXONOMY_LINK_GROUPS.some(
            (group) => taxonomyLinks[group.key].length > 0
          );

          return (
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

              {renderCardAudio?.(card)}

              <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed sm:grid-cols-2">
                <div className="rounded-lg bg-amber-50/70 px-3 py-2">
                  <div className="text-[10px] font-extrabold tracking-wide text-amber-800 uppercase">
                    American English IPA
                  </div>
                  <div
                    dir="ltr"
                    lang="en"
                    className="mt-0.5 font-mono text-sm font-bold text-slate-900"
                  >
                    {card.teacher_sheet.ipa_american}
                  </div>
                </div>

                {PEDAGOGICAL_FIELD_GROUPS.map((field) => (
                  <div
                    key={field.key}
                    className={`rounded-lg px-3 py-2 ${field.boxClass}`}
                  >
                    <div
                      className={`text-[10px] font-extrabold tracking-wide uppercase ${field.labelClass}`}
                    >
                      {field.label}
                    </div>
                    <div
                      dir="rtl"
                      lang="ar"
                      className="mt-0.5 text-right font-medium text-slate-800"
                    >
                      {card.teacher_sheet[field.key]}
                    </div>
                  </div>
                ))}
              </div>

              {hasTaxonomyLinks && (
                <div
                  data-card-taxonomy-links={card.card_id}
                  className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-100 pt-2 text-[11px]"
                >
                  {TAXONOMY_LINK_GROUPS.map((group) => {
                    const items: TaxonomyItem[] = taxonomyLinks[group.key];
                    if (items.length === 0) return null;
                    return (
                      <div
                        key={group.key}
                        className="flex flex-wrap items-center gap-1"
                      >
                        <span className="font-extrabold text-slate-500">
                          {group.label}:
                        </span>
                        {items.map((item) => (
                          <span
                            key={item.id}
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-medium ${group.pillClass}`}
                          >
                            <span>{item.label}</span>
                            <code className="font-mono text-[10px] opacity-75">
                              {item.id}
                            </code>
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </article>
  );
}
