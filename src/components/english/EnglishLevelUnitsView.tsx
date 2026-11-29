import React from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/studio/icons";
import {
  getUnitMapEntriesByLevel,
  getUnitsByLevel,
} from "@/curriculum/english-catalog";
import { LtrIsolate } from "@/components/english/bidi-text";
import { EnglishTopbar } from "@/components/english/EnglishTopbar";
import {
  EnglishHubCardShell,
  LEVEL_THEME,
  PLANNED_UNIT_CARD_THEME,
  UNIT_CARD_THEME,
} from "@/components/english/EnglishHubCards";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";
import { getAvailableEnglishCardThumbMap } from "@/lib/english-card-art";
import { formatEasternNumber } from "@/lib/numerals";
import type {
  AcquisitionLevel,
  CurriculumUnitMapEntry,
  EnglishUnit,
  TeachingCard,
} from "@/domain/english-types";

/**
 * Selects up to 3 representative cards across a Unit's deck (opening vocabulary,
 * early play object, and later functional phrase) for the fanned Unit preview.
 */
function selectUnitPreviewCards(
  cards: readonly TeachingCard[]
): TeachingCard[] {
  if (cards.length <= 3) return [...cards];
  const preferredIndices = [0, 2, Math.min(8, cards.length - 1)];
  const seen = new Set<number>();
  return preferredIndices
    .filter((idx) => {
      if (seen.has(idx) || idx < 0 || idx >= cards.length) return false;
      seen.add(idx);
      return true;
    })
    .map((idx) => cards[idx]);
}

function UnitCardFannedPreview({
  unit,
  thumbMap,
}: {
  unit: EnglishUnit;
  thumbMap: Record<string, string>;
}): React.ReactElement {
  const previewCards = selectUnitPreviewCards(unit.cards);

  const transforms = [
    "-rotate-12 translate-x-2 translate-y-1",
    "z-10 -translate-y-1 scale-105",
    "rotate-12 -translate-x-2 translate-y-1",
  ];

  return (
    <div
      data-unit-card-preview={unit.unit_id}
      className="flex items-center justify-center"
    >
      {previewCards.map((card, idx) => {
        const thumbSrc = thumbMap[card.card_id];
        return (
          <div
            key={card.card_id}
            className={`flex aspect-[3/4] w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-[#FFFDF8] shadow-md transition-transform duration-300 ${transforms[idx] ?? ""}`}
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
        );
      })}
    </div>
  );
}

function UnitSummaryCard({
  unit,
  unitIndex,
}: {
  unit: EnglishUnit;
  unitIndex: number;
}): React.ReactElement {
  const thumbMap = getAvailableEnglishCardThumbMap(unit.cards);
  const sessionCount = unit.pacing?.length ?? 5;

  return (
    <EnglishHubCardShell
      id={`unit-${unit.unit_id}`}
      dataAttributes={{
        "data-unit-id": unit.unit_id,
        "data-unit-card": unit.unit_id.toLowerCase(),
      }}
      palette={UNIT_CARD_THEME}
      badgeContent={
        <>
          <span>الوحدة {formatEasternNumber(unitIndex)}</span>
          <span>·</span>
          <LtrIsolate>{unit.unit_id}</LtrIsolate>
        </>
      }
      statContent={
        <>
          <span>{formatEasternNumber(sessionCount)} جلسات</span>
          <span className="text-slate-300">•</span>
          <span>{formatEasternNumber(unit.cards.length)} بطاقة</span>
        </>
      }
      visualContent={<UnitCardFannedPreview unit={unit} thumbMap={thumbMap} />}
      titleAr={unit.title_ar}
      subtitleEn={unit.title}
      descriptionAr={unit.description_ar}
      ctaContent={
        <Link
          href={`/english/unit/${unit.unit_id}`}
          aria-label={`تصفح بطاقات ${unit.title_ar}`}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-black text-white transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm ${UNIT_CARD_THEME.buttonBg}`}
        >
          <span>تصفح بطاقات الوحدة</span>
          <ArrowLeftIcon size={16} />
        </Link>
      }
    />
  );
}

function PlannedUnitSummaryCard({
  entry,
}: {
  entry: CurriculumUnitMapEntry;
}): React.ReactElement {
  return (
    <EnglishHubCardShell
      id={`unit-${entry.unit_id}`}
      dataAttributes={{
        "data-unit-id": entry.unit_id,
        "data-unit-card": entry.unit_id.toLowerCase(),
        "data-unit-status": "planned",
      }}
      palette={PLANNED_UNIT_CARD_THEME}
      badgeContent={
        <>
          <span>الوحدة {formatEasternNumber(entry.order)}</span>
          <span>·</span>
          <LtrIsolate>{entry.unit_id}</LtrIsolate>
        </>
      }
      statContent={
        <>
          <span>{formatEasternNumber(5)} جلسات</span>
          <span className="text-slate-300">•</span>
          <span>{formatEasternNumber(12)} بطاقة</span>
        </>
      }
      visualContent={
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center gap-2 text-center opacity-75"
        >
          <span className="rounded-full border border-slate-200 bg-white/90 px-4 py-1.5 text-xs font-black text-slate-600 shadow-2xs">
            قريبًا
          </span>
          <span className="text-[11px] font-bold tracking-wide text-slate-400">
            <LtrIsolate lang="en">{entry.unit_id}</LtrIsolate>
          </span>
        </div>
      }
      titleAr={entry.title_ar}
      subtitleEn={entry.title}
      descriptionAr={entry.theme_ar}
      ctaContent={
        <div
          aria-disabled="true"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-slate-100 px-5 py-3 text-xs font-black text-slate-500 sm:text-sm"
        >
          <span>قريبًا</span>
        </div>
      }
    />
  );
}

/**
 * Acquisition Level units directory page view (/english/level/[levelId]).
 * Displays the level overview alongside its authored and planned English Units.
 */
export function EnglishLevelUnitsView({
  level,
}: {
  level: AcquisitionLevel;
}): React.ReactElement {
  const theme = LEVEL_THEME[level.id];
  const authoredUnits = getUnitsByLevel(level.id);
  const authoredById = new Map(
    authoredUnits.map((unit) => [unit.unit_id, unit])
  );
  const mapEntries = getUnitMapEntriesByLevel(level.id);
  const plannedCount = mapEntries.filter(
    (entry) => !authoredById.has(entry.unit_id)
  ).length;
  const totalActiveCards = authoredUnits.reduce(
    (sum, u) => sum + u.cards.length,
    0
  );

  return (
    <div
      dir="rtl"
      lang="ar"
      data-english-level-page={level.id}
      className="home-sky-bg min-h-screen pb-16 text-slate-900"
    >
      <EnglishTopbar
        segments={[
          { label: "الرئيسية", href: "/" },
          { label: "المحادثة الإنجليزية", href: "/english" },
          { label: `${theme.orderLabelAr} (${level.id})` },
        ]}
        actions={
          <Link
            href="/english"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <ArrowRightIcon size={14} />
            <span>جميع المستويات</span>
          </Link>
        }
      />

      <header className="mx-auto max-w-4xl px-4 pt-9 pb-6 text-center sm:pt-12 sm:pb-8">
        <div className="mb-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-slate-800 shadow-sm">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black text-white ${theme.badgeBg}`}
          >
            <LtrIsolate lang="en">{level.id}</LtrIsolate>
          </span>
          <span>{theme.orderLabelAr}</span>
          <span className="text-slate-300">•</span>
          <LtrIsolate lang="en">{level.name}</LtrIsolate>
        </div>

        <h1
          className={`mb-3 text-3xl font-black tracking-tight sm:text-4xl ${theme.titleText}`}
        >
          {level.name_ar}
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
          {level.focus_ar}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-slate-900">
              {formatEasternNumber(mapEntries.length)}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              إجمالي الوحدات
            </span>
          </div>
          <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-orange-700">
              {formatEasternNumber(authoredUnits.length)}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              وحدات جاهزة
            </span>
          </div>
          {plannedCount > 0 && (
            <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
              <b className="block text-base font-black text-slate-600">
                {formatEasternNumber(plannedCount)}
              </b>
              <span className="text-[11px] font-semibold text-slate-500">
                وحدات مخططة
              </span>
            </div>
          )}
          <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-emerald-700">
              {formatEasternNumber(totalActiveCards)}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              بطاقة تعليمية (<LtrIsolate>A6</LtrIsolate>)
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-2 sm:px-6">
        <section
          id={`level-${level.id}-units`}
          aria-labelledby={`level-${level.id}-units-heading`}
        >
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id={`level-${level.id}-units-heading`}
                className="text-2xl font-black text-slate-900"
              >
                وحدات {theme.orderLabelAr}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-black text-white shadow-2xs ${theme.badgeBg}`}
              >
                <LtrIsolate lang="en">{`${level.id} · ${level.name}`}</LtrIsolate>
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">
              اختر الوحدة لتصفح البطاقات التعليمية ذات الوجهين (
              <LtrIsolate>A6</LtrIsolate>) أو طباعتها أو فتح دليل المعلمة (
              <LtrIsolate>A4</LtrIsolate>)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mapEntries.map((entry) => {
              const authored = authoredById.get(entry.unit_id);
              if (authored) {
                return (
                  <UnitSummaryCard
                    key={authored.unit_id}
                    unit={authored}
                    unitIndex={entry.order}
                  />
                );
              }
              return (
                <PlannedUnitSummaryCard key={entry.unit_id} entry={entry} />
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
