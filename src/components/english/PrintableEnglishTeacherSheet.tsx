import React from "react";
import {
  CARD_TYPE_LABELS,
  MASTER_TAXONOMY,
  getAcquisitionLevel,
  getUnitOverviewSummary,
  resolveCardTaxonomyLinks,
  type UnitOverviewSummary,
  type UnitSpiralReviewGroup,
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
import {
  PRINT_PAGE_PROFILES,
  formatPageMarginCss,
} from "@/lib/print-page-profiles";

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
    <header className="mb-2.5 border-b-2 border-[#B4782C] pb-2">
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
      className="rounded-lg border border-[#DFC99B] bg-[#FBF6E6] p-2 text-[11px]"
    >
      <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#E8DCB8] pb-1">
        <span className="font-extrabold text-[#7A4E14]">
          صندوق وسائل الوحدة
        </span>
        <LtrIsolate
          lang="en"
          className="rounded bg-[#8A5A19] px-1.5 py-0.5 text-[9.5px] font-extrabold text-white"
        >
          Unit Prop Box
        </LtrIsolate>
      </div>
      <ul className="space-y-0.5">
        {props.map((prop, idx) => (
          <li
            key={`${prop.label_en}-${idx}`}
            className="flex items-center justify-between gap-1 text-[10px] leading-tight"
          >
            <span className="flex items-center gap-1">
              <span
                data-prop-checkbox="true"
                aria-hidden="true"
                className="inline-block size-2.5 shrink-0 rounded-[2px] border border-[#8A5A19] bg-white"
              />
              <span aria-hidden="true">{prop.icon}</span>
              <span className="font-semibold">
                <BidiText text={prop.label_ar} />
              </span>
            </span>
            <LtrIsolate
              lang="en"
              className="text-[9.5px] font-medium text-[#6E7781]"
            >
              {prop.label_en}
            </LtrIsolate>
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatShortCardPill(
  cardId: string,
  cardShortLabels: Record<string, string>
): string {
  const rawNum = Number(cardId.split("-").pop());
  const numLabel = Number.isFinite(rawNum)
    ? formatEasternNumber(rawNum)
    : cardId;
  const shortLabel = cardShortLabels[cardId];
  return shortLabel && shortLabel !== cardId
    ? `${numLabel} · ${shortLabel}`
    : numLabel;
}

const SESSION_RHYTHM_STEPS: ReadonlyArray<{
  step: string;
  titleAr: string;
  durationAr: string;
  detailAr: string;
}> = [
  {
    step: "١",
    titleAr: "مراجعة حلزونية",
    durationAr: "٢ د",
    detailAr: "استرجاع سريع بالحركة",
  },
  {
    step: "٢",
    titleAr: "عرض + TPR",
    durationAr: "٤ د",
    detailAr: "البطاقة + النموذج الصوتي",
  },
  {
    step: "٣",
    titleAr: "لعب وترديد",
    durationAr: "٥ د",
    detailAr: "تطبيق خطوات اللعب",
  },
  {
    step: "٤",
    titleAr: "سُلّم الدعم",
    durationAr: "٢–٤ د",
    detailAr: "إشارة ← كلمة ← جملة",
  },
];

function TeacherSheetSessionRhythmBar(): React.ReactElement {
  return (
    <section
      data-session-rhythm="true"
      aria-label="إيقاع الجلسة"
      className="mb-2 break-inside-avoid rounded-xl border border-[#E2D6B8] bg-[#FAF6E8] px-2.5 py-1.5"
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] font-black text-[#7A4E14]">
          إيقاع الجلسة اليومية (١٠–١٥ دقيقة)
        </span>
        <LtrIsolate lang="en" className="text-[10px] font-bold text-[#8A5A19]">
          10–15 Min Session Rhythm
        </LtrIsolate>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 print:grid-cols-4">
        {SESSION_RHYTHM_STEPS.map((item) => (
          <div
            key={item.step}
            className="flex items-start gap-1.5 rounded-lg border border-[#E5DEC9] bg-[var(--english-paper)] px-2 py-1"
          >
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#B4782C] text-[10px] font-black text-white">
              {item.step}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-extrabold leading-tight">
                <span>{item.titleAr}</span>
                <span className="text-[9.5px] font-bold text-[#8A5A19]">
                  ({item.durationAr})
                </span>
              </div>
              <div className="text-[9.5px] leading-tight text-[#57606A]">
                {item.detailAr}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TeacherSheetUnitPacing({
  pacing,
  unitProps,
  cardShortLabels,
}: {
  pacing: readonly UnitPacingSession[];
  unitProps?: readonly UnitPropItem[];
  cardShortLabels: Record<string, string>;
}): React.ReactElement {
  return (
    <section
      data-unit-pacing="true"
      aria-labelledby="unit-pacing-heading"
      className="mb-2 break-inside-avoid rounded-xl border border-[#E2D6B8] bg-[#FAF6E8] p-2.5"
    >
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-1">
        <h2
          id="unit-pacing-heading"
          className="text-xs font-black tracking-tight"
        >
          توزيع جلسات الوحدة والمراجعة الحلزونية (
          {formatEasternNumber(pacing.length)} جلسات)
        </h2>
        <LtrIsolate lang="en" className="text-[11px] font-bold text-[#7A4E14]">
          Unit Pacing &amp; Spiral Review
        </LtrIsolate>
      </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 print:grid-cols-3">
        {pacing.map((session) => (
          <div
            key={session.session}
            className="rounded-lg border border-[#E5DEC9] bg-[var(--english-paper)] p-1.5 text-[11px]"
          >
            <div className="mb-0.5 flex items-center justify-between gap-1.5">
              <span className="font-bold leading-tight">
                <BidiText text={session.title_ar} />
              </span>
              <LtrIsolate className="rounded bg-[#B4782C] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-white">
                S{session.session}
              </LtrIsolate>
            </div>
            <div className="mb-1 text-left text-[10px] font-semibold leading-tight text-[#6E7781]">
              <LtrIsolate lang="en">{session.title}</LtrIsolate>
            </div>
            <div className="mb-0.5 flex flex-wrap items-center gap-1">
              <span className="text-[9.5px] font-extrabold text-[#57606A]">
                جديد:
              </span>
              {session.new_card_ids.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  title={id}
                  className="rounded bg-[var(--english-ink)] px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-white hover:bg-[#B4782C]"
                >
                  <LtrIsolate>
                    {formatShortCardPill(id, cardShortLabels)}
                  </LtrIsolate>
                </a>
              ))}
            </div>
            <div className="mb-1 flex flex-wrap items-center gap-1">
              <span className="text-[9.5px] font-extrabold text-[#8A5A19]">
                مراجعة:
              </span>
              {session.review_card_ids.length > 0 ? (
                session.review_card_ids.map((id) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    title={id}
                    className="rounded border border-[#DFC99B] bg-[#FBF2DF] px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-[#7A4E14] hover:bg-[#F5E6C4]"
                  >
                    <LtrIsolate>
                      {formatShortCardPill(id, cardShortLabels)}
                    </LtrIsolate>
                  </a>
                ))
              ) : (
                <span className="text-[9.5px] text-[#8C959F]">—</span>
              )}
            </div>
            <p className="text-right text-[10px] leading-snug text-[#4B525A]">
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

function TeacherSheetSpiralReviewStrip({
  groups,
}: {
  groups: readonly UnitSpiralReviewGroup[];
}): React.ReactElement {
  return (
    <section
      data-cross-unit-spiral="true"
      aria-label="المراجعة الحلزونية من الوحدات السابقة"
      className="mb-2 break-inside-avoid rounded-xl border border-[#DFC99B] bg-[#FBF6E6] px-2.5 py-1.5"
    >
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-black text-[#7A4E14]">
          المراجعة الحلزونية من الوحدات السابقة
        </span>
        <LtrIsolate lang="en" className="text-[10px] font-bold text-[#8A5A19]">
          Cross-Unit Spiral Review
        </LtrIsolate>
      </div>
      {groups.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {groups.map((group) => (
            <div
              key={group.sourceUnitId}
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5D3B3] bg-white px-2 py-0.5 text-[10px]"
            >
              <LtrIsolate className="rounded bg-[#8A5A19] px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-white">
                {group.sourceUnitId}
              </LtrIsolate>
              {group.items.map((item) => (
                <LtrIsolate
                  key={item.id}
                  lang="en"
                  className="rounded border border-[#E5DEC9] bg-[#FAF6E8] px-1.5 py-0.5 font-semibold text-[#4B525A]"
                >
                  {item.label}
                </LtrIsolate>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[10.5px] leading-snug text-[#57606A]">
          الوحدة التأسيسية الأولى — لا توجد مفردات مسترجعة من وحدات سابقة؛ تُبنى
          المراجعة الحلزونية داخلياً عبر الجلسات الخمس.
        </p>
      )}
    </section>
  );
}

function TeacherSheetLanguageSnapshot({
  summary,
}: {
  summary: UnitOverviewSummary;
}): React.ReactElement {
  return (
    <section
      data-unit-language-snapshot="true"
      aria-label="خريطة لغة الوحدة"
      className="mb-2 break-inside-avoid rounded-xl border border-[#E2D6B8] bg-[var(--english-paper)] px-2.5 py-1.5"
    >
      <div className="mb-1 flex items-center justify-between border-b border-[#E5DEC9] pb-1">
        <span className="text-[11px] font-black text-[var(--english-ink)]">
          خريطة لغة الوحدة السريعة
        </span>
        <LtrIsolate lang="en" className="text-[10px] font-bold text-[#7A4E14]">
          Unit Language Snapshot
        </LtrIsolate>
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 print:grid-cols-3">
        <div className="rounded-lg border border-[#E5DEC9] bg-[#FAF6E8] p-1.5">
          <div className="mb-1 text-[10px] font-extrabold text-[#57606A]">
            المفردات المستهدفة ({formatEasternNumber(summary.vocabulary.length)}
            )
          </div>
          <div className="flex flex-wrap gap-1">
            {summary.vocabulary.map((word) => (
              <LtrIsolate
                key={word}
                lang="en"
                className="rounded border border-[#DDD6C1] bg-white px-1.5 py-0.5 text-[9.5px] font-bold text-[var(--english-ink)]"
              >
                {word}
              </LtrIsolate>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5DEC9] bg-[#FAF6E8] p-1.5">
          <div className="mb-1 text-[10px] font-extrabold text-[#57606A]">
            التراكيب والأنماط ({formatEasternNumber(summary.patterns.length)})
          </div>
          <div className="flex flex-wrap gap-1">
            {summary.patterns.map((pattern) => (
              <LtrIsolate
                key={pattern}
                lang="en"
                className="rounded border border-[#DFC99B] bg-[#FBF2DF] px-1.5 py-0.5 text-[9.5px] font-bold text-[#7A4E14]"
              >
                {pattern}
              </LtrIsolate>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5DEC9] bg-[#FAF6E8] p-1.5">
          <div className="mb-1 text-[10px] font-extrabold text-[#57606A]">
            توزيع أنواع البطاقات
          </div>
          <ul className="space-y-0.5 text-[9.5px]">
            {summary.cardTypeCounts.map((entry) => (
              <li
                key={entry.type}
                className="flex items-center justify-between gap-1.5"
              >
                <LtrIsolate lang="en" className="font-semibold text-[#4B525A]">
                  {entry.label}
                </LtrIsolate>
                <span className="rounded bg-white px-1.5 py-0.5 font-bold text-[#7A4E14]">
                  {formatEasternNumber(entry.count)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function TeacherSheetSessionTracker({
  pacing,
}: {
  pacing: readonly UnitPacingSession[];
}): React.ReactElement {
  return (
    <section
      data-session-tracker="true"
      aria-label="سجل متابعة الجلسات"
      className="break-inside-avoid rounded-xl border border-[#DDD6C1] bg-[#F9F6EC] px-2.5 py-1.5"
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] font-black text-[var(--english-ink)]">
          سجل متابعة الجلسات والملاحظة الصفية
        </span>
        <LtrIsolate lang="en" className="text-[10px] font-bold text-[#6E7781]">
          Session Check-Off &amp; Support Ladder Pulse
        </LtrIsolate>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 print:grid-cols-5">
        {pacing.map((session) => (
          <div
            key={session.session}
            className="rounded-lg border border-[#DDD6C1] bg-white p-1.5 text-[9.5px]"
          >
            <div className="mb-0.5 flex items-center justify-between">
              <LtrIsolate className="rounded bg-[#B4782C] px-1.5 py-0.5 font-mono font-extrabold text-white">
                S{session.session}
              </LtrIsolate>
              <span className="flex items-center gap-1 font-bold text-[#4B525A]">
                <span
                  aria-hidden="true"
                  className="inline-block size-2.5 rounded-[2px] border border-[#8A5A19] bg-white"
                />
                أُنجزت
              </span>
            </div>
            <div className="mb-0.5 text-[#6E7781]">التاريخ: ____/____</div>
            <div className="flex items-center justify-between text-[9px] font-semibold text-[#57606A]">
              <span>○ إشارة</span>
              <span>○ كلمة</span>
              <span>○ جملة</span>
            </div>
          </div>
        ))}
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
      className="break-inside-avoid scroll-mt-20 rounded-xl border border-[#DFD7C2] bg-[#FFFDF8] px-2.5 py-1.5"
    >
      {/* ── Anchor Row: 3:4 Thumbnail + Identity + Target + IPA + Audio QR ── */}
      <div className="mb-0.5 flex items-center justify-between gap-2 border-b border-[#EEE8D6] pb-0.5">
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
        className="mb-0.5 rounded-lg border border-[#E6DFC8] bg-[#F7F3E3] px-2 py-0.5 text-[11px] leading-tight"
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
      <div className="grid grid-cols-1 gap-1 text-[11px] leading-tight sm:grid-cols-2 print:grid-cols-2">
        {PEDAGOGY_COLUMN_GROUPS.map((field) => (
          <div
            key={field.key}
            className={`rounded-lg px-2 py-0.5 ${field.boxClass}`}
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
          className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-[#EEE8D6] pt-0.5 text-[10px]"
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
  const overviewSummary = getUnitOverviewSummary(unit);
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
        @page ${PRINT_PAGE_PROFILES["english-a4"].pageName} {
          size: A4 portrait;
          margin: ${formatPageMarginCss(PRINT_PAGE_PROFILES["english-a4"].marginsMm)};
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
          className="print-unit-sheet a4-sheet english-a4-sheet mx-auto box-border flex w-full max-w-[210mm] flex-col justify-between border border-[#E5DEC9] px-6 py-4 text-right shadow-sm max-sm:min-h-0 print:min-h-[297mm] print:w-[210mm] print:border-0 print:px-0 print:py-0 print:shadow-none"
        >
          <div>
            {page.pageNumber === 1 ? (
              <>
                <TeacherSheetUnitHeader unit={unit} />
                <TeacherSheetSessionRhythmBar />
                {unit.pacing && unit.pacing.length > 0 && (
                  <TeacherSheetUnitPacing
                    pacing={unit.pacing}
                    unitProps={unit.unit_props}
                    cardShortLabels={overviewSummary.cardShortLabels}
                  />
                )}
                <TeacherSheetSpiralReviewStrip
                  groups={overviewSummary.spiralReviewGroups}
                />
                <TeacherSheetLanguageSnapshot summary={overviewSummary} />
                {unit.pacing && unit.pacing.length > 0 && (
                  <TeacherSheetSessionTracker pacing={unit.pacing} />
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
              <div className="space-y-1">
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
