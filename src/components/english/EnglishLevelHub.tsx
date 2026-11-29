import React from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/studio/icons";
import {
  MASTER_TAXONOMY,
  getAcquisitionLevels,
  getUnitMapEntriesByLevel,
  getUnitsByLevel,
} from "@/curriculum/english-catalog";
import { LtrIsolate } from "@/components/english/bidi-text";
import { EnglishTopbar } from "@/components/english/EnglishTopbar";
import {
  EnglishHubCardShell,
  LEVEL_THEME,
} from "@/components/english/EnglishHubCards";
import { formatEasternNumber, toEasternArabicNumerals } from "@/lib/numerals";
import type {
  AcquisitionLevel,
  AcquisitionLevelId,
  EnglishUnit,
} from "@/domain/english-types";

function AcquisitionLevelVisualModel({
  levelId,
}: {
  levelId: AcquisitionLevelId;
}): React.ReactElement {
  if (levelId === "L1") {
    return (
      <svg
        viewBox="0 0 160 56"
        width="100%"
        height="100%"
        className="max-h-16 w-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="بطاقة استماع وإشارة"
      >
        {/* Sound wave arcs */}
        <path
          d="M36 20C32 24 32 32 36 36"
          className="stroke-amber-400"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M28 15C22 22 22 34 28 41"
          className="stroke-amber-300"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Mini A6 picture card */}
        <rect
          x="52"
          y="4"
          width="44"
          height="48"
          rx="8"
          className="fill-amber-50/95 stroke-amber-400"
          strokeWidth="2"
        />
        {/* Apple illustration inside card */}
        <circle cx="74" cy="30" r="11" className="fill-rose-500" />
        <path
          d="M74 18C74 15 76 13 79 13"
          className="stroke-amber-800"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse
          cx="78"
          cy="16"
          rx="4"
          ry="2.2"
          transform="rotate(-20 78 16)"
          className="fill-emerald-500"
        />
        {/* Pointing target cue on right */}
        <circle
          cx="120"
          cy="28"
          r="12"
          className="fill-white/90 stroke-amber-400"
          strokeWidth="2"
        />
        <circle cx="120" cy="28" r="5" className="fill-amber-500" />
        <line
          x1="98"
          y1="28"
          x2="106"
          y2="28"
          className="stroke-amber-400"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      </svg>
    );
  }

  if (levelId === "L2") {
    return (
      <svg
        viewBox="0 0 160 56"
        width="100%"
        height="100%"
        className="max-h-16 w-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="لبنات بناء الجملة"
      >
        {/* Block 1: Subject */}
        <rect
          x="10"
          y="11"
          width="40"
          height="34"
          rx="8"
          className="fill-sky-500 shadow-xs"
        />
        <circle cx="30" cy="23" r="5" className="fill-white" />
        <path
          d="M22 36C22 32 25.5 30 30 30C34.5 30 38 32 38 36"
          className="stroke-white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Connector 1 */}
        <line
          x1="50"
          y1="28"
          x2="60"
          y2="28"
          className="stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Block 2: Verb / Action */}
        <rect
          x="60"
          y="11"
          width="40"
          height="34"
          rx="8"
          className="fill-white/95 stroke-sky-400"
          strokeWidth="2"
        />
        <path
          d="M72 28H88M88 28L83 23M88 28L83 33"
          className="stroke-sky-600"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Connector 2 */}
        <line
          x1="100"
          y1="28"
          x2="110"
          y2="28"
          className="stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Block 3: Object */}
        <rect
          x="110"
          y="11"
          width="40"
          height="34"
          rx="8"
          className="fill-sky-100 stroke-sky-400"
          strokeWidth="2"
        />
        <circle cx="130" cy="28" r="8" className="fill-sky-500" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 160 56"
      width="100%"
      height="100%"
      className="max-h-16 w-auto"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="حوار متبادل"
    >
      {/* Left dialogue bubble */}
      <rect
        x="18"
        y="7"
        width="64"
        height="30"
        rx="12"
        className="fill-emerald-500"
      />
      <path d="M28 37L22 45L36 37H28Z" className="fill-emerald-500" />
      <line
        x1="32"
        y1="19"
        x2="68"
        y2="19"
        className="stroke-white"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="26"
        x2="56"
        y2="26"
        className="stroke-emerald-100"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Right reply bubble */}
      <rect
        x="78"
        y="17"
        width="64"
        height="30"
        rx="12"
        className="fill-white/95 stroke-emerald-400"
        strokeWidth="2"
      />
      <path d="M132 47L138 53L124 47H132Z" className="fill-emerald-400" />
      <line
        x1="92"
        y1="29"
        x2="128"
        y2="29"
        className="stroke-emerald-600"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="92"
        y1="36"
        x2="116"
        y2="36"
        className="stroke-emerald-300"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function formatLevelStatLabel(
  authoredUnits: EnglishUnit[],
  plannedTotal: number
): string {
  const totalCards = authoredUnits.reduce((sum, u) => sum + u.cards.length, 0);
  if (authoredUnits.length === 0) {
    return `${formatEasternNumber(plannedTotal)} وحدات مخططة • قيد الإعداد`;
  }
  if (authoredUnits.length < plannedTotal) {
    return `${formatEasternNumber(authoredUnits.length)} من ${formatEasternNumber(plannedTotal)} وحدات • ${formatEasternNumber(totalCards)} بطاقة`;
  }
  return `${authoredUnits.length === 1 ? "وحدة واحدة" : `${formatEasternNumber(authoredUnits.length)} وحدات`} • ${formatEasternNumber(totalCards)} بطاقة`;
}

function AcquisitionLevelCard({
  level,
  units,
  plannedTotal,
}: {
  level: AcquisitionLevel;
  units: EnglishUnit[];
  plannedTotal: number;
}): React.ReactElement {
  const theme = LEVEL_THEME[level.id];
  const hasAuthored = units.length > 0;
  const statLabel = formatLevelStatLabel(units, plannedTotal);

  return (
    <EnglishHubCardShell
      dataAttributes={{
        "data-level-id": level.id,
        "data-level-card": level.id.toLowerCase(),
      }}
      palette={theme}
      badgeContent={
        <>
          <span>{theme.orderLabelAr}</span>
          <LtrIsolate>{level.id}</LtrIsolate>
        </>
      }
      statContent={<span>{statLabel}</span>}
      visualContent={<AcquisitionLevelVisualModel levelId={level.id} />}
      titleAr={level.name_ar}
      subtitleEn={level.name}
      descriptionAr={level.focus_ar}
      ctaContent={
        <Link
          href={`/english/level/${level.id}`}
          className={
            hasAuthored
              ? `inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-black text-white transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm ${theme.buttonBg}`
              : "inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-slate-100 px-5 py-3 text-xs font-black text-slate-700 transition-all duration-200 hover:bg-slate-200/70 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm"
          }
        >
          <span>
            {hasAuthored
              ? `تصفح وحدات ${theme.orderLabelAr}`
              : `استعرض خطة ${theme.orderLabelAr}`}
          </span>
          <ArrowLeftIcon size={16} />
        </Link>
      }
    />
  );
}

/**
 * Spoken English Level Hub (/english).
 * Displays the three Acquisition Levels (L1, L2, L3), linking each into /english/level/[levelId].
 */
export function EnglishLevelHub(): React.ReactElement {
  const levels = getAcquisitionLevels();
  const unitsByLevel = new Map(
    levels.map((level) => [level.id, getUnitsByLevel(level.id)])
  );
  const mapCountByLevel = new Map(
    levels.map((level) => [level.id, getUnitMapEntriesByLevel(level.id).length])
  );
  const totalActiveUnits = levels.reduce(
    (sum, level) => sum + (unitsByLevel.get(level.id)?.length ?? 0),
    0
  );
  const totalActiveCards = levels.reduce(
    (sum, level) =>
      sum +
      (unitsByLevel.get(level.id) ?? []).reduce(
        (uSum, u) => uSum + u.cards.length,
        0
      ),
    0
  );
  const easternAgeBand = toEasternArabicNumerals(
    MASTER_TAXONOMY.age_band.replace("-", "–")
  );

  return (
    <div
      dir="rtl"
      lang="ar"
      className="home-sky-bg min-h-screen pb-16 text-slate-900"
      data-english-hub="true"
    >
      <EnglishTopbar
        segments={[
          { label: "الرئيسية", href: "/" },
          { label: "المحادثة الإنجليزية" },
        ]}
        actions={
          <nav
            aria-label="التنقل السريع"
            className="flex items-center gap-2 text-xs font-bold"
          >
            <Link
              href="/math"
              className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-indigo-500/10 hover:text-indigo-700"
            >
              الرياضيات
            </Link>
            <Link
              href="/reading"
              className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-emerald-500/10 hover:text-emerald-700"
            >
              القراءة والفهم
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <ArrowRightIcon size={14} />
              <span>الرئيسية</span>
            </Link>
          </nav>
        }
      />

      {/* ── Airy Hero (Arabic-First RTL) ── */}
      <header className="mx-auto max-w-4xl px-4 pt-9 pb-6 text-center sm:pt-12 sm:pb-8">
        <div className="mb-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-amber-800 shadow-sm">
          <span aria-hidden="true">💬</span>
          <span>ركن المحادثة الإنجليزية</span>
          <span className="text-amber-300">•</span>
          <LtrIsolate lang="en">{MASTER_TAXONOMY.dialect}</LtrIsolate>
          <span className="text-amber-300">•</span>
          <span>الأعمار {easternAgeBand} سنوات</span>
        </div>

        <h1 className="mb-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
          <span className="bg-gradient-to-l from-amber-600 to-orange-600 bg-clip-text text-transparent">
            المحادثة الإنجليزية
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
          مسار تأسيسي شفهي لأطفال ما قبل القراءة والكتابة، ينتقل بالطفل من
          الاستيعاب السمعي والإشارة إلى التحدث التلقائي بالإنجليزية الأمريكية
          عبر بطاقات تعليمية مطبوعة ذات وجهين (<LtrIsolate>A6</LtrIsolate>).
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-amber-700">
              {formatEasternNumber(levels.length)}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              مستويات اكتساب
            </span>
          </div>
          <div className="min-w-[120px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-orange-700">
              {formatEasternNumber(totalActiveUnits)}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              وحدة تعليمية نشطة
            </span>
          </div>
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

      <main className="mx-auto max-w-6xl space-y-12 px-4 pt-2 sm:px-6">
        {/* ── Acquisition Levels Grid ── */}
        <section aria-labelledby="acquisition-levels-heading">
          <div className="mb-6">
            <h2
              id="acquisition-levels-heading"
              className="text-2xl font-black text-slate-900"
            >
              مستويات اكتساب المحادثة
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500">
              ثلاثة مستويات متدرجة تنتقل بالطفل من الفهم السمعي والإشارة إلى
              الحوار التلقائي الكامل
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {levels.map((level) => (
              <AcquisitionLevelCard
                key={level.id}
                level={level}
                units={unitsByLevel.get(level.id) ?? []}
                plannedTotal={mapCountByLevel.get(level.id) ?? 0}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
