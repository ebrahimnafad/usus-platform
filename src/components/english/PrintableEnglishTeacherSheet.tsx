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
  UnitPacingSession,
  UnitPropItem,
} from "@/domain/english-types";
import { BidiText, LtrIsolate } from "@/components/english/bidi-text";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";
import { QrCodeSvg } from "@/components/worksheet/WorksheetHeaderQrCodes";
import { getAvailableEnglishCardThumbMap } from "@/lib/english-card-art";
import { formatEasternNumber } from "@/lib/numerals";
import { buildEnglishTeacherSheetQrUrl } from "@/lib/qr";

export interface PrintableEnglishTeacherSheetProps {
  unit: EnglishUnit;
  /**
   * Optional origin (e.g. `https://example.com`) used to build absolute
   * scannable QR target URLs for each card.
   */
  qrOrigin?: string;
  /**
   * Optional pre-resolved `card_id -> thumbnail URL` map; defaults to
   * filesystem resolution (`thumbs/<id>.webp` → `<id>.webp` → SVG fallback).
   */
  cardThumbMap?: Record<string, string>;
  /**
   * Optional interactive audio player renderer injected by the page route so
   * PrintableEnglishTeacherSheet stays Server-only for /api/english-print-html.
   */
  renderCardAudio?: (card: TeachingCard) => React.ReactNode;
}

const PAGE_1_CARD_LIMIT = 0;
const CARDS_PER_PAGE = 4;

export interface TeacherSheetIndexedCard {
  card: TeachingCard;
  cardNumber: number;
}

export interface TeacherSheetPage {
  pageNumber: number;
  cards: ReadonlyArray<TeacherSheetIndexedCard>;
}

/**
 * Dynamically paginates a Unit's cards across A4 Teacher Sheet pages:
 * Page 1 is a dedicated Unit Overview (Unit Header, Unit Pacing & Spiral
 * Review, and Unit Prop Box, with 0 cards); starting from Page 2, each page
 * holds 4 cards.
 */
export function paginateTeacherSheetCards(
  cards: readonly TeachingCard[]
): TeacherSheetPage[] {
  const indexed = cards.map((card, idx) => ({ card, cardNumber: idx + 1 }));
  const pages: TeacherSheetPage[] = [
    {
      pageNumber: 1,
      cards: indexed.slice(0, PAGE_1_CARD_LIMIT),
    },
  ];

  for (let i = PAGE_1_CARD_LIMIT; i < indexed.length; i += CARDS_PER_PAGE) {
    pages.push({
      pageNumber: pages.length + 1,
      cards: indexed.slice(i, i + CARDS_PER_PAGE),
    });
  }

  return pages;
}

function formatPageCounter(pageNumber: number, totalPages: number): string {
  return `صفحة ${formatEasternNumber(pageNumber)} من ${formatEasternNumber(totalPages)}`;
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
    pillClass: "border-[#DDD6C1] bg-[#F5F1E4]",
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

function CardAudioQrBadge({
  unitId,
  cardId,
  qrOrigin,
  printOnly = false,
}: {
  unitId: string;
  cardId: string;
  qrOrigin?: string;
  printOnly?: boolean;
}): React.ReactElement {
  const qrUrl = buildEnglishTeacherSheetQrUrl({
    origin: qrOrigin,
    unitId,
    cardId,
    play: true,
  });

  return (
    <a
      href={qrUrl}
      data-card-audio-qr={cardId}
      data-qr-target={qrUrl}
      aria-label={`رمز QR لتشغيل صوت البطاقة ${cardId}`}
      title={qrUrl}
      className={`group ${
        printOnly ? "hidden print:flex" : "flex"
      } shrink-0 flex-col items-center gap-0.5 text-center no-underline`}
    >
      <span className="inline-flex rounded-lg border border-[#DDD6C1] bg-white p-0.5 shadow-2xs">
        <QrCodeSvg value={qrUrl} sizePx={48} fill="currentColor" />
      </span>
      <span className="text-[10px] font-bold leading-none text-[#57606A]">
        استماع
      </span>
    </a>
  );
}

function CardThumbnail({
  cardId,
  alt,
  thumbSrc,
}: {
  cardId: string;
  alt: string;
  thumbSrc?: string;
}): React.ReactElement {
  return (
    <div
      data-card-thumb={cardId}
      className="flex aspect-[3/4] w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5DEC9] bg-white shadow-2xs"
    >
      {thumbSrc ? (
        <img src={thumbSrc} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <TeachingCardIllustration cardId={cardId} />
      )}
    </div>
  );
}

function TeacherSheetUnitHeader({
  unit,
}: {
  unit: EnglishUnit;
}): React.ReactElement {
  const level = getAcquisitionLevel(unit.level);
  const cardCountAr = formatEasternNumber(unit.cards.length);

  return (
    <header className="mb-4 border-b-2 border-[#B4782C] pb-3">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
            <LtrIsolate className="rounded-full bg-[#B4782C] px-2 py-0.5 font-mono text-white">
              {unit.unit_id}
            </LtrIsolate>
            <LtrIsolate
              lang="en"
              className="rounded-full border border-[#E5D3B3] bg-[#FBF2DF] px-2 py-0.5 text-[#7A4E14]"
            >
              {`${unit.level} · ${level?.name ?? unit.level}`}
            </LtrIsolate>
            <span className="rounded-full border border-[#DDD6C1] bg-[#F5F1E4] px-2 py-0.5 text-[#4B525A]">
              دليل المعلمة · <LtrIsolate>{unit.teacher_sheet_size}</LtrIsolate>
            </span>
            <LtrIsolate
              lang="en"
              className="rounded-full border border-[#DDD6C1] bg-[#F5F1E4] px-2 py-0.5 text-[#4B525A]"
            >
              {MASTER_TAXONOMY.dialect}
            </LtrIsolate>
          </div>
          <h1 className="text-lg font-black leading-tight tracking-tight">
            دليل المعلمة — <LtrIsolate lang="en">{unit.title}</LtrIsolate>
          </h1>
          <p className="mt-0.5 text-[11px] font-medium text-[#57606A]">
            النطق الصوتي، التوجيهات الحركية، وملاحظات التقديم لجميع البطاقات (
            {cardCountAr} بطاقة).
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-[#DDD6C1] bg-[#F7F3E7] px-2.5 py-1 text-center">
          <div className="text-[10px] font-bold tracking-wide text-[#6E7781]">
            الأعمار <LtrIsolate>{MASTER_TAXONOMY.age_band}</LtrIsolate>
          </div>
          <div className="text-xs font-black text-[#9A6018]">
            {cardCountAr} بطاقة
          </div>
        </div>
      </div>

      <nav
        aria-label="فهرس البطاقات"
        className="no-print mt-2 flex flex-wrap gap-1.5 border-t border-[#E8E1CC] pt-2"
      >
        {unit.cards.map((card) => (
          <a
            key={card.card_id}
            href={`#${card.card_id}`}
            className="rounded-md border border-[#DDD6C1] bg-[#F9F6EC] px-2 py-0.5 font-mono text-[11px] font-bold transition hover:border-[#B4782C] hover:bg-[#FBF2DF] hover:text-[#7A4E14]"
          >
            <LtrIsolate>#{card.card_id}</LtrIsolate>
          </a>
        ))}
      </nav>
    </header>
  );
}

function UnitPropBoxCard({
  props,
}: {
  props: readonly UnitPropItem[];
}): React.ReactElement {
  return (
    <div
      data-unit-prop-box="true"
      className="rounded-lg border border-[#DFC99B] bg-[#FBF6E6] p-3 text-xs"
    >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E8DCB8] pb-1.5">
        <span className="font-extrabold text-[#7A4E14]">
          صندوق وسائل الوحدة
        </span>
        <LtrIsolate
          lang="en"
          className="rounded bg-[#8A5A19] px-2 py-0.5 text-[10px] font-extrabold text-white"
        >
          Unit Prop Box
        </LtrIsolate>
      </div>
      <ul className="space-y-1.5">
        {props.map((prop, idx) => (
          <li
            key={`${prop.label_en}-${idx}`}
            className="flex items-center justify-between gap-1.5 text-[11px] leading-snug"
          >
            <span className="flex items-center gap-1.5">
              <span
                data-prop-checkbox="true"
                aria-hidden="true"
                className="inline-block size-3 shrink-0 rounded-[2px] border border-[#8A5A19] bg-white"
              />
              <span aria-hidden="true">{prop.icon}</span>
              <span className="font-semibold">
                <BidiText text={prop.label_ar} />
              </span>
            </span>
            <LtrIsolate
              lang="en"
              className="text-[10px] font-medium text-[#6E7781]"
            >
              {prop.label_en}
            </LtrIsolate>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeacherSheetUnitPacing({
  pacing,
  unitProps,
}: {
  pacing: readonly UnitPacingSession[];
  unitProps?: readonly UnitPropItem[];
}): React.ReactElement {
  return (
    <section
      data-unit-pacing="true"
      aria-labelledby="unit-pacing-heading"
      className="break-inside-avoid rounded-xl border border-[#E2D6B8] bg-[#FAF6E8] p-4"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-2">
        <h2
          id="unit-pacing-heading"
          className="text-sm font-black tracking-tight"
        >
          توزيع جلسات الوحدة والمراجعة الحلزونية (
          {formatEasternNumber(pacing.length)} جلسات)
        </h2>
        <LtrIsolate lang="en" className="text-xs font-bold text-[#7A4E14]">
          Unit Pacing &amp; Spiral Review
        </LtrIsolate>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 print:grid-cols-3">
        {pacing.map((session) => (
          <div
            key={session.session}
            className="rounded-lg border border-[#E5DEC9] bg-[var(--english-paper)] p-3 text-xs"
          >
            <div className="mb-1 flex items-center justify-between gap-1.5">
              <span className="font-bold leading-snug">
                <BidiText text={session.title_ar} />
              </span>
              <LtrIsolate className="rounded bg-[#B4782C] px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                S{session.session}
              </LtrIsolate>
            </div>
            <div className="mb-2 text-left text-[10.5px] font-semibold leading-snug text-[#6E7781]">
              <LtrIsolate lang="en">{session.title}</LtrIsolate>
            </div>
            <div className="mb-1.5 flex flex-wrap items-center gap-1">
              <span className="text-[10px] font-extrabold text-[#57606A]">
                جديد:
              </span>
              {session.new_card_ids.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="rounded bg-[var(--english-ink)] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-white hover:bg-[#B4782C]"
                >
                  <LtrIsolate>{id}</LtrIsolate>
                </a>
              ))}
            </div>
            <div className="mb-2 flex flex-wrap items-center gap-1">
              <span className="text-[10px] font-extrabold text-[#8A5A19]">
                مراجعة:
              </span>
              {session.review_card_ids.length > 0 ? (
                session.review_card_ids.map((id) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="rounded border border-[#DFC99B] bg-[#FBF2DF] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-[#7A4E14] hover:bg-[#F5E6C4]"
                  >
                    <LtrIsolate>{id}</LtrIsolate>
                  </a>
                ))
              ) : (
                <span className="text-[10px] text-[#8C959F]">—</span>
              )}
            </div>
            <p className="text-right text-[11px] leading-relaxed text-[#4B525A]">
              <BidiText text={session.focus_ar} />
            </p>
          </div>
        ))}

        {unitProps && unitProps.length > 0 && (
          <UnitPropBoxCard props={unitProps} />
        )}
      </div>
    </section>
  );
}

function TeacherSheetRunningHeader({
  unit,
  pageNumber,
  totalPages,
}: {
  unit: EnglishUnit;
  pageNumber: number;
  totalPages: number;
}): React.ReactElement {
  return (
    <header
      data-teacher-sheet-running-header="true"
      className="mb-2 flex items-center justify-between border-b border-[#DDD6C1] pb-1.5 text-xs"
    >
      <div className="flex items-center gap-2 font-bold">
        <LtrIsolate className="rounded bg-[#B4782C] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white">
          {unit.unit_id}
        </LtrIsolate>
        <span>دليل المعلمة</span>
        <span className="text-[#8C959F]">·</span>
        <LtrIsolate lang="en">{unit.title}</LtrIsolate>
      </div>
      <div className="font-semibold text-[#57606A]">
        {formatPageCounter(pageNumber, totalPages)}
      </div>
    </header>
  );
}

function TeacherSheetRunningFooter({
  unitId,
  pageNumber,
  totalPages,
}: {
  unitId: string;
  pageNumber: number;
  totalPages: number;
}): React.ReactElement {
  return (
    <footer
      data-teacher-sheet-running-footer="true"
      className="mt-2 flex items-center justify-between border-t border-[#E5DEC9] pt-1.5 text-[11px] font-medium text-[#6E7781]"
    >
      <span>
        أُسُس · دليل المعلمة · <LtrIsolate>{unitId}</LtrIsolate>
      </span>
      <span>{formatPageCounter(pageNumber, totalPages)}</span>
    </footer>
  );
}

function TeacherSheetCardEntry({
  card,
  cardNumber,
  unitId,
  qrOrigin,
  thumbSrc,
  renderCardAudio,
}: {
  card: TeachingCard;
  cardNumber: number;
  unitId: string;
  qrOrigin?: string;
  thumbSrc?: string;
  renderCardAudio?: (card: TeachingCard) => React.ReactNode;
}): React.ReactElement {
  const taxonomyLinks = resolveCardTaxonomyLinks(card);
  const hasTaxonomyLinks = TAXONOMY_LINK_GROUPS.some(
    (group) => taxonomyLinks[group.key].length > 0
  );

  return (
    <section
      id={card.card_id}
      data-teacher-card-id={card.card_id}
      aria-labelledby={`heading-${card.card_id}`}
      className="break-inside-avoid scroll-mt-20 rounded-xl border border-[#DFD7C2] bg-[#FFFDF8] px-2.5 py-2"
    >
      {/* ── Anchor Row: 3:4 Thumbnail + Identity + Target + IPA + Audio QR ── */}
      <div className="mb-1 flex items-center justify-between gap-2.5 border-b border-[#EEE8D6] pb-1">
        <div className="flex min-w-0 items-center gap-2">
          <CardThumbnail
            cardId={card.card_id}
            alt={card.front.illustration_brief}
            thumbSrc={thumbSrc}
          />

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <LtrIsolate className="rounded-md bg-[var(--english-ink)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold leading-none text-white">
                {String(cardNumber).padStart(2, "0")} · {card.card_id}
              </LtrIsolate>
              <LtrIsolate
                lang="en"
                className="rounded-full border border-[#E5D3B3] bg-[#FBF2DF] px-2 py-0.5 text-[10px] font-extrabold leading-none text-[#7A4E14]"
              >
                {CARD_TYPE_LABELS[card.card_type]}
              </LtrIsolate>
              <h2
                id={`heading-${card.card_id}`}
                className="text-xs font-black leading-tight"
              >
                <LtrIsolate lang="en">
                  {card.back.target_vocabulary.join(" · ")}
                </LtrIsolate>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
              <span className="font-bold text-[#8A5A19]">النطق الأمريكي:</span>
              <LtrIsolate
                lang="en"
                className="rounded border border-[#E5D3B3] bg-[#FBF6E8] px-1.5 py-0.5 font-mono leading-none font-bold"
              >
                {card.teacher_sheet.ipa_american}
              </LtrIsolate>
            </div>
          </div>
        </div>

        <CardAudioQrBadge
          unitId={unitId}
          cardId={card.card_id}
          qrOrigin={qrOrigin}
          printOnly={Boolean(renderCardAudio)}
        />
      </div>

      {renderCardAudio?.(card)}

      {/* ── Elevated TPR & Props Action Strip ── */}
      <div
        data-tpr-strip={card.card_id}
        className="mb-1 rounded-lg border border-[#E6DFC8] bg-[#F7F3E3] px-2.5 py-1 text-[11px] leading-tight"
      >
        <div className="mb-0.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold tracking-wide text-[#8A5A19]">
            الحركة والوسائل · TPR &amp; Props
          </span>
          {card.teacher_sheet.prop_tag_ar && (
            <span
              data-prop-tag="true"
              className="rounded-full border border-[#D9C498] bg-[var(--english-paper)] px-2 py-0.5 text-[9.5px] font-extrabold leading-none text-[#7A4E14]"
            >
              <BidiText text={card.teacher_sheet.prop_tag_ar} />
            </span>
          )}
        </div>
        <div className="text-right font-medium">
          <BidiText text={card.teacher_sheet.tpr_and_props} />
        </div>
      </div>

      {/* ── Unified 2-Column RTL Pedagogy Block ── */}
      <div className="grid grid-cols-1 gap-1.5 text-[11px] leading-tight sm:grid-cols-2 print:grid-cols-2">
        {PEDAGOGY_COLUMN_GROUPS.map((field) => (
          <div
            key={field.key}
            className={`rounded-lg px-2.5 py-1 ${field.boxClass}`}
          >
            <div
              className={`text-[10px] font-extrabold tracking-wide ${field.labelClass}`}
            >
              {field.label}
            </div>
            <div className="mt-0.5 text-right font-medium">
              <BidiText text={card.teacher_sheet[field.key]} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Compact RTL Master Curriculum Taxonomy Footer ── */}
      {hasTaxonomyLinks && (
        <div
          data-card-taxonomy-links={card.card_id}
          className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-[#EEE8D6] pt-1 text-[10px]"
        >
          {TAXONOMY_LINK_GROUPS.map((group) => {
            const items: TaxonomyItem[] = taxonomyLinks[group.key];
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
                    className={`inline-flex items-center rounded border px-1.5 py-0 font-medium ${group.pillClass}`}
                  >
                    <LtrIsolate lang="en">{item.label}</LtrIsolate>
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/**
 * Printable A4 Teacher Sheet (`دليل المعلمة`) for a Spoken English unit.
 * Renders an RTL-first (`dir="rtl" lang="ar"`), warm-paper (`#FFFDF6`) A4
 * multi-page layout with automatic bidi isolation and dynamic pagination:
 * Page 1 holds the Unit header, session pacing + Unit Prop Box, and up to
 * 2 cards; subsequent pages hold up to 4 cards each with running
 * headers/footers and `break-inside: avoid`.
 */
export function PrintableEnglishTeacherSheet({
  unit,
  qrOrigin,
  cardThumbMap,
  renderCardAudio,
}: PrintableEnglishTeacherSheetProps): React.ReactElement {
  const resolvedThumbMap =
    cardThumbMap ?? getAvailableEnglishCardThumbMap(unit.cards);
  const pages = paginateTeacherSheetCards(unit.cards);
  const totalPages = pages.length;

  return (
    <div
      dir="rtl"
      lang="ar"
      data-english-teacher-sheet={unit.unit_id}
      className="space-y-6 print:space-y-0"
    >
      <style>{`
        @page english-teacher-sheet {
          size: A4 portrait;
          margin: 8mm 10mm 8mm 10mm;
        }
        @media print {
          .english-a4-sheet {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .print-unit-sheet + .print-unit-sheet {
            break-before: page;
            page-break-before: always;
          }
        }
      `}</style>

      {pages.map((page) => (
        <article
          key={page.pageNumber}
          data-teacher-sheet-page={page.pageNumber}
          className="print-unit-sheet a4-sheet english-a4-sheet mx-auto box-border flex flex-col justify-between border border-[#E5DEC9] px-6 py-4 text-right shadow-sm print:border-0 print:px-0 print:py-0 print:shadow-none"
          style={{
            width: "210mm",
            minHeight: "297mm",
          }}
        >
          <div>
            {page.pageNumber === 1 ? (
              <>
                <TeacherSheetUnitHeader unit={unit} />
                {unit.pacing && unit.pacing.length > 0 && (
                  <TeacherSheetUnitPacing
                    pacing={unit.pacing}
                    unitProps={unit.unit_props}
                  />
                )}
              </>
            ) : (
              <TeacherSheetRunningHeader
                unit={unit}
                pageNumber={page.pageNumber}
                totalPages={totalPages}
              />
            )}

            {page.cards.length > 0 && (
              <div className="space-y-1.5">
                {page.cards.map(({ card, cardNumber }) => (
                  <TeacherSheetCardEntry
                    key={card.card_id}
                    card={card}
                    cardNumber={cardNumber}
                    unitId={unit.unit_id}
                    qrOrigin={qrOrigin}
                    thumbSrc={resolvedThumbMap[card.card_id]}
                    renderCardAudio={renderCardAudio}
                  />
                ))}
              </div>
            )}
          </div>

          <TeacherSheetRunningFooter
            unitId={unit.unit_id}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
          />
        </article>
      ))}
    </div>
  );
}
