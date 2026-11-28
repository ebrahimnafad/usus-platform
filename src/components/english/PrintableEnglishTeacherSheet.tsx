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
import { BidiText, LtrIsolate } from "@/components/english/bidi-text";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";
import { getAvailableEnglishCardThumbMap } from "@/lib/english-card-art";
import { formatEasternNumber } from "@/lib/numerals";
import { buildEnglishTeacherAudioQrUrl, generateQrSvgPath } from "@/lib/qr";

export interface PrintableEnglishTeacherSheetProps {
  unit: EnglishUnit;
  /**
   * Optional origin (e.g. `https://example.com`) used to build absolute
   * scannable QR target URLs for the Unit header and each card.
   */
  qrOrigin?: string;
  /**
   * Optional pre-resolved `card_id -> thumbnail URL` map; defaults to
   * filesystem resolution (`thumbs/<id>.webp` → `<id>.webp` → SVG fallback).
   */
  cardThumbMap?: Record<string, string>;
  /**
   * When true, renders only Page 1 (Unit Dashboard, Unit Prop Box, and first
   * two cards) for quick pre-class prep or 1-page printing.
   */
  dashboardOnly?: boolean;
  /**
   * Optional interactive audio player renderer injected by the page route so
   * PrintableEnglishTeacherSheet stays Server-only for /api/english-print-html.
   */
  renderCardAudio?: (card: TeachingCard) => React.ReactNode;
}

const PAGE_1_CARD_LIMIT = 2;
const SUBSEQUENT_PAGE_CARD_LIMIT = 4;

interface TeacherSheetPage {
  pageNumber: number;
  cards: ReadonlyArray<{ card: TeachingCard; cardNumber: number }>;
}

function paginateTeacherSheetCards(
  cards: readonly TeachingCard[]
): TeacherSheetPage[] {
  const indexed = cards.map((card, idx) => ({ card, cardNumber: idx + 1 }));
  const pages: TeacherSheetPage[] = [
    {
      pageNumber: 1,
      cards: indexed.slice(0, PAGE_1_CARD_LIMIT),
    },
  ];

  for (
    let i = PAGE_1_CARD_LIMIT;
    i < indexed.length;
    i += SUBSEQUENT_PAGE_CARD_LIMIT
  ) {
    pages.push({
      pageNumber: pages.length + 1,
      cards: indexed.slice(i, i + SUBSEQUENT_PAGE_CARD_LIMIT),
    });
  }

  return pages;
}

function formatPageCounter(pageNumber: number, totalPages: number): string {
  return `صفحة ${formatEasternNumber(pageNumber)} من ${formatEasternNumber(totalPages)}`;
}

function AudioQrBadge({
  qrUrl,
  labelAr,
  ariaLabel,
  dataAttr,
}: {
  qrUrl: string;
  labelAr: string;
  ariaLabel: string;
  dataAttr: { kind: "unit"; unitId: string } | { kind: "card"; cardId: string };
}): React.ReactElement {
  const { size, path } = generateQrSvgPath(qrUrl);
  const viewBox = `-2 -2 ${size + 4} ${size + 4}`;
  const dataProps =
    dataAttr.kind === "unit"
      ? { "data-unit-audio-qr": dataAttr.unitId }
      : { "data-card-audio-qr": dataAttr.cardId };

  return (
    <a
      href={qrUrl}
      {...dataProps}
      data-qr-target={qrUrl}
      aria-label={ariaLabel}
      title={qrUrl}
      className="group flex shrink-0 flex-col items-center gap-0.5 text-center no-underline"
    >
      <span className="inline-flex rounded-lg border border-[#DDD6C1] bg-white p-0.5 shadow-2xs">
        <svg
          width="48"
          height="48"
          viewBox={viewBox}
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="-2"
            y="-2"
            width={size + 4}
            height={size + 4}
            fill="#ffffff"
          />
          <path d={path} fill="#24292F" />
        </svg>
      </span>
      <span className="text-[10px] font-bold leading-none text-[#57606A]">
        {labelAr}
      </span>
    </a>
  );
}

const PEDAGOGY_COLUMN_GROUPS: ReadonlyArray<{
  key: "teaching_notes" | "common_mistakes";
  label: string;
  boxClass: string;
  labelClass: string;
}> = [
  {
    key: "teaching_notes",
    label: "كيف تُقدّمينها؟ · Teaching Notes",
    boxClass: "border border-[#D7E3D4] bg-[#F2F7F0]",
    labelClass: "text-[#2E6240]",
  },
  {
    key: "common_mistakes",
    label: "تجنّبي · Common Mistakes",
    boxClass: "border border-[#EBD5D2] bg-[#FDF3F2]",
    labelClass: "text-[#9B3B35]",
  },
];

const TAXONOMY_LINK_GROUPS: ReadonlyArray<{
  key: "prerequisites" | "linked_structures" | "expands_to";
  labelAr: string;
  pillClass: string;
}> = [
  {
    key: "prerequisites",
    labelAr: "يتطلب:",
    pillClass: "border-[#DDD6C1] bg-[#F5F1E4] text-[#24292F]",
  },
  {
    key: "linked_structures",
    labelAr: "مرتبط بـ:",
    pillClass: "border-[#E6CFA3] bg-[#FCF5E5] text-[#7A4E14]",
  },
  {
    key: "expands_to",
    labelAr: "يُمهّد لـ:",
    pillClass: "border-[#C8DFC8] bg-[#EEF6EE] text-[#265836]",
  },
];

/**
 * Printable A4 Teacher Sheet (`دليل المعلمة`) for a Spoken English unit.
 * Renders an RTL-first (`dir="rtl" lang="ar"`), warm-paper (`#FFFDF6`) A4
 * multi-page layout with automatic bidi isolation and dynamic pagination:
 * Page 1 holds the Unit Dashboard + up to 2 cards; subsequent pages hold up to
 * 4 cards each with running headers/footers and `break-inside: avoid`.
 */
export function PrintableEnglishTeacherSheet({
  unit,
  qrOrigin,
  cardThumbMap,
  dashboardOnly = false,
  renderCardAudio,
}: PrintableEnglishTeacherSheetProps): React.ReactElement {
  const level = getAcquisitionLevel(unit.level);
  const resolvedThumbMap =
    cardThumbMap ?? getAvailableEnglishCardThumbMap(unit.cards);
  const allPages = paginateTeacherSheetCards(unit.cards);
  const pages = dashboardOnly ? allPages.slice(0, 1) : allPages;
  const totalPages = pages.length;
  const unitQrCardId = unit.cards[0]?.card_id;
  const unitAudioQrUrl = unitQrCardId
    ? buildEnglishTeacherAudioQrUrl({
        origin: qrOrigin,
        unitId: unit.unit_id,
        cardId: unitQrCardId,
      })
    : undefined;

  return (
    <div
      dir="rtl"
      lang="ar"
      data-english-teacher-sheet={unit.unit_id}
      data-teacher-sheet-mode={dashboardOnly ? "dashboard" : "full"}
      className="space-y-6 text-[#24292F] print:space-y-0"
    >
      <style>{`
        @page english-teacher-sheet {
          size: A4 portrait;
          margin: 10mm 11mm 12mm 11mm;
        }
        @media print {
          .print-unit-sheet + .print-unit-sheet {
            break-before: page;
            page-break-before: always;
          }
        }
      `}</style>

      {pages.map((page) => {
        const isFirstPage = page.pageNumber === 1;

        return (
          <article
            key={page.pageNumber}
            dir="rtl"
            lang="ar"
            data-teacher-sheet-page={page.pageNumber}
            className="print-unit-sheet a4-sheet english-a4-sheet mx-auto box-border flex flex-col justify-between border border-[#E5DEC9] bg-[#FFFDF6] px-7 py-6 text-right text-[#24292F] shadow-sm print:border-0 print:px-0 print:py-0 print:shadow-none"
            style={{
              width: "210mm",
              minHeight: "297mm",
              backgroundColor: "#FFFDF6",
              color: "#24292F",
            }}
          >
            <div>
              {isFirstPage ? (
                <>
                  {/* ── Page 1 Sheet Header ── */}
                  <header className="mb-4 border-b-2 border-[#B4782C] pb-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                          <span
                            dir="ltr"
                            className="rounded-full bg-[#B4782C] px-2.5 py-0.5 font-mono text-white"
                          >
                            {unit.unit_id}
                          </span>
                          <span className="rounded-full border border-[#E5D3B3] bg-[#FBF2DF] px-2.5 py-0.5 text-[#7A4E14]">
                            <BidiText
                              text={`${unit.level} · ${level?.name ?? unit.level}`}
                            />
                          </span>
                          <span className="rounded-full border border-[#DDD6C1] bg-[#F5F1E4] px-2.5 py-0.5 text-[#4B525A]">
                            دليل المعلمة ·{" "}
                            <BidiText text={unit.teacher_sheet_size} />
                          </span>
                          <span className="rounded-full border border-[#DDD6C1] bg-[#F5F1E4] px-2.5 py-0.5 text-[#4B525A]">
                            <BidiText text={MASTER_TAXONOMY.dialect} />
                          </span>
                        </div>
                        <h1 className="text-xl font-black tracking-tight text-[#24292F]">
                          دليل المعلمة — <LtrIsolate>{unit.title}</LtrIsolate>
                        </h1>
                        <p className="mt-0.5 text-xs font-medium text-[#57606A]">
                          النطق الصوتي، التوجيهات الحركية، وملاحظات التقديم
                          لجميع البطاقات (
                          {formatEasternNumber(unit.cards.length)} بطاقة).
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <div className="rounded-xl border border-[#DDD6C1] bg-[#F7F3E7] px-3 py-1.5 text-center">
                          <div className="text-[10px] font-bold tracking-wide text-[#6E7781]">
                            الأعمار{" "}
                            <LtrIsolate>{MASTER_TAXONOMY.age_band}</LtrIsolate>
                          </div>
                          <div className="text-sm font-black text-[#9A6018]">
                            {formatEasternNumber(unit.cards.length)} بطاقة
                          </div>
                        </div>

                        {unitAudioQrUrl && (
                          <AudioQrBadge
                            qrUrl={unitAudioQrUrl}
                            labelAr="صوت الوحدة"
                            ariaLabel={`رمز QR لصوت الوحدة ${unit.unit_id}`}
                            dataAttr={{ kind: "unit", unitId: unit.unit_id }}
                          />
                        )}
                      </div>
                    </div>

                    {/* Quick-jump anchor index */}
                    <nav
                      aria-label="فهرس البطاقات"
                      className="no-print mt-3 flex flex-wrap gap-1.5 border-t border-[#E8E1CC] pt-2.5"
                    >
                      {unit.cards.map((card) => (
                        <a
                          key={card.card_id}
                          href={`#${card.card_id}`}
                          dir="ltr"
                          className="rounded-md border border-[#DDD6C1] bg-[#F9F6EC] px-2 py-0.5 font-mono text-[11px] font-bold text-[#24292F] transition hover:border-[#B4782C] hover:bg-[#FBF2DF] hover:text-[#7A4E14]"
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
                      className="mb-4 break-inside-avoid rounded-xl border border-[#E2D6B8] bg-[#FAF6E8] p-3"
                    >
                      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-1.5">
                        <h2
                          id="unit-pacing-heading"
                          className="text-sm font-black tracking-tight text-[#24292F]"
                        >
                          توزيع جلسات الوحدة والمراجعة الحلزونية (
                          {formatEasternNumber(unit.pacing.length)} جلسات)
                        </h2>
                        <span
                          dir="ltr"
                          lang="en"
                          className="text-[11px] font-bold text-[#7A4E14]"
                        >
                          Unit Pacing &amp; Spiral Review
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {unit.pacing.map((session) => (
                          <div
                            key={session.session}
                            className="rounded-lg border border-[#E5DEC9] bg-[#FFFDF6] p-2 text-xs"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="font-bold text-[#24292F]">
                                <BidiText text={session.title_ar} />
                              </span>
                              <span
                                dir="ltr"
                                className="rounded bg-[#B4782C] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white"
                              >
                                S{session.session}
                              </span>
                            </div>
                            <div
                              dir="ltr"
                              className="mb-1.5 text-left text-[11px] font-semibold text-[#6E7781]"
                            >
                              {session.title}
                            </div>
                            <div className="mb-1 flex flex-wrap items-center gap-1">
                              <span className="text-[10px] font-extrabold text-[#57606A]">
                                جديد:
                              </span>
                              {session.new_card_ids.map((id) => (
                                <a
                                  key={id}
                                  href={`#${id}`}
                                  dir="ltr"
                                  className="rounded bg-[#24292F] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-[#B4782C]"
                                >
                                  {id}
                                </a>
                              ))}
                            </div>
                            <div className="mb-1.5 flex flex-wrap items-center gap-1">
                              <span className="text-[10px] font-extrabold text-[#8A5A19]">
                                مراجعة:
                              </span>
                              {session.review_card_ids.length > 0 ? (
                                session.review_card_ids.map((id) => (
                                  <a
                                    key={id}
                                    href={`#${id}`}
                                    dir="ltr"
                                    className="rounded border border-[#DFC99B] bg-[#FBF2DF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#7A4E14] hover:bg-[#F5E6C4]"
                                  >
                                    {id}
                                  </a>
                                ))
                              ) : (
                                <span className="text-[10px] text-[#8C959F]">
                                  —
                                </span>
                              )}
                            </div>
                            <p className="text-right text-[11px] leading-snug text-[#4B525A]">
                              <BidiText text={session.focus_ar} />
                            </p>
                          </div>
                        ))}

                        {unit.unit_props && unit.unit_props.length > 0 && (
                          <div
                            data-unit-prop-box="true"
                            className="rounded-lg border border-[#DFC99B] bg-[#FBF6E6] p-2 text-xs"
                          >
                            <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#E8DCB8] pb-1">
                              <span className="font-extrabold text-[#7A4E14]">
                                صندوق وسائل الوحدة
                              </span>
                              <span
                                dir="ltr"
                                lang="en"
                                className="rounded bg-[#8A5A19] px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                              >
                                Unit Prop Box
                              </span>
                            </div>
                            <ul className="space-y-1">
                              {unit.unit_props.map((prop, idx) => (
                                <li
                                  key={`${prop.label_en}-${idx}`}
                                  className="flex items-center justify-between gap-1.5 text-[11px] leading-tight text-[#24292F]"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span
                                      data-prop-checkbox="true"
                                      aria-hidden="true"
                                      className="inline-block size-3 shrink-0 rounded-[3px] border border-[#8A5A19] bg-white"
                                    />
                                    <span aria-hidden="true">{prop.icon}</span>
                                    <span className="font-semibold">
                                      <BidiText text={prop.label_ar} />
                                    </span>
                                  </span>
                                  <span
                                    dir="ltr"
                                    lang="en"
                                    className="text-[10px] font-medium text-[#6E7781]"
                                  >
                                    {prop.label_en}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </>
              ) : (
                /* ── Pages 2+ Running Header ── */
                <header
                  data-teacher-sheet-running-header="true"
                  className="mb-3.5 flex items-center justify-between border-b border-[#DDD6C1] pb-2 text-xs text-[#57606A]"
                >
                  <div className="flex items-center gap-2 font-bold text-[#24292F]">
                    <span
                      dir="ltr"
                      className="rounded bg-[#B4782C] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white"
                    >
                      {unit.unit_id}
                    </span>
                    <span>دليل المعلمة</span>
                    <span className="text-[#8C959F]">·</span>
                    <LtrIsolate>{unit.title}</LtrIsolate>
                  </div>
                  <div className="font-semibold">
                    {formatPageCounter(page.pageNumber, totalPages)}
                  </div>
                </header>
              )}

              {/* ── Cards on this A4 Page ── */}
              <div className="space-y-3">
                {page.cards.map(({ card, cardNumber }) => {
                  const thumbSrc = resolvedThumbMap[card.card_id];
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
                      className="break-inside-avoid scroll-mt-20 rounded-xl border border-[#DFD7C2] bg-[#FFFDF8] p-3"
                    >
                      {/* ── Anchor Row: 3:4 Thumbnail + Identity + Target + IPA + Audio QR ── */}
                      <div className="mb-2 flex items-center justify-between gap-3 border-b border-[#EEE8D6] pb-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div
                            data-card-thumb={card.card_id}
                            className="flex aspect-[3/4] w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5DEC9] bg-white shadow-2xs"
                          >
                            {thumbSrc ? (
                              <img
                                src={thumbSrc}
                                alt={card.front.illustration_brief}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <TeachingCardIllustration cardId={card.card_id} />
                            )}
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                dir="ltr"
                                className="rounded-md bg-[#24292F] px-2 py-0.5 font-mono text-xs font-extrabold text-white"
                              >
                                {String(cardNumber).padStart(2, "0")} ·{" "}
                                {card.card_id}
                              </span>
                              <span
                                dir="ltr"
                                className="rounded-full border border-[#E5D3B3] bg-[#FBF2DF] px-2 py-0.5 text-[10px] font-extrabold text-[#7A4E14]"
                              >
                                {CARD_TYPE_LABELS[card.card_type]}
                              </span>
                            </div>

                            <h2
                              id={`heading-${card.card_id}`}
                              dir="ltr"
                              className="text-sm font-black leading-snug text-[#24292F]"
                            >
                              {card.back.target_vocabulary.join(" · ")}
                            </h2>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="font-bold text-[#8A5A19]">
                                النطق الأمريكي:
                              </span>
                              <span
                                dir="ltr"
                                lang="en"
                                className="rounded border border-[#E5D3B3] bg-[#FBF6E8] px-1.5 py-0.5 font-mono font-bold text-[#24292F]"
                              >
                                {card.teacher_sheet.ipa_american}
                              </span>
                            </div>
                          </div>
                        </div>

                        <AudioQrBadge
                          qrUrl={buildEnglishTeacherAudioQrUrl({
                            origin: qrOrigin,
                            unitId: unit.unit_id,
                            cardId: card.card_id,
                          })}
                          labelAr="استماع"
                          ariaLabel={`رمز QR لتشغيل صوت البطاقة ${card.card_id}`}
                          dataAttr={{ kind: "card", cardId: card.card_id }}
                        />
                      </div>

                      {renderCardAudio?.(card)}

                      {/* ── Elevated TPR & Props Action Strip ── */}
                      <div
                        data-tpr-strip={card.card_id}
                        className="mb-2 rounded-lg border border-[#E6DFC8] bg-[#F7F3E3] px-3 py-2 text-xs leading-relaxed"
                      >
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold tracking-wide text-[#8A5A19]">
                            الحركة والوسائل · TPR &amp; Props
                          </span>
                          {card.teacher_sheet.prop_tag_ar && (
                            <span
                              data-prop-tag="true"
                              className="rounded-full border border-[#D9C498] bg-[#FFFDF6] px-2 py-0.5 text-[10px] font-extrabold text-[#7A4E14]"
                            >
                              <BidiText text={card.teacher_sheet.prop_tag_ar} />
                            </span>
                          )}
                        </div>
                        <div className="text-right font-medium text-[#24292F]">
                          <BidiText text={card.teacher_sheet.tpr_and_props} />
                        </div>
                      </div>

                      {/* ── Unified 2-Column RTL Pedagogy Block ── */}
                      <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed sm:grid-cols-2">
                        {PEDAGOGY_COLUMN_GROUPS.map((field) => (
                          <div
                            key={field.key}
                            className={`rounded-lg px-3 py-2 ${field.boxClass}`}
                          >
                            <div
                              className={`text-[10px] font-extrabold tracking-wide ${field.labelClass}`}
                            >
                              {field.label}
                            </div>
                            <div className="mt-0.5 text-right font-medium text-[#24292F]">
                              <BidiText text={card.teacher_sheet[field.key]} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* ── Compact RTL Master Curriculum Taxonomy Footer ── */}
                      {hasTaxonomyLinks && (
                        <div
                          data-card-taxonomy-links={card.card_id}
                          dir="rtl"
                          className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 border-t border-[#EEE8D6] pt-2 text-[11px]"
                        >
                          {TAXONOMY_LINK_GROUPS.map((group) => {
                            const items: TaxonomyItem[] =
                              taxonomyLinks[group.key];
                            if (items.length === 0) return null;
                            return (
                              <div
                                key={group.key}
                                className="flex flex-wrap items-center gap-1"
                              >
                                <span className="font-extrabold text-[#57606A]">
                                  {group.labelAr}
                                </span>
                                {items.map((item) => (
                                  <span
                                    key={item.id}
                                    className={`inline-flex items-center rounded border px-1.5 py-0.5 font-medium ${group.pillClass}`}
                                  >
                                    <LtrIsolate>{item.label}</LtrIsolate>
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
            </div>

            {/* ── Running Footer ── */}
            <footer
              data-teacher-sheet-running-footer="true"
              className="mt-3 flex items-center justify-between border-t border-[#E5DEC9] pt-2 text-[11px] font-medium text-[#6E7781]"
            >
              <span>
                أُسُس · دليل المعلمة · <LtrIsolate>{unit.unit_id}</LtrIsolate>
              </span>
              <span>{formatPageCounter(page.pageNumber, totalPages)}</span>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
