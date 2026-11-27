import React from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ArrowRightIcon } from "@/components/studio/icons";
import {
  CARD_TYPE_LABELS,
  LIBRARY_IDS,
  LIBRARY_LABELS,
  MASTER_TAXONOMY,
  getAcquisitionLevels,
  getAllCategories,
  getTaxonomyItem,
  getUnitsByLevel,
} from "@/curriculum/english-catalog";
import type {
  EnglishCardType,
  EnglishUnit,
  TeachingCard,
} from "@/domain/english-types";

const CARD_TYPE_STYLES: Record<
  EnglishCardType,
  { badge: string; border: string }
> = {
  vocabulary: {
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    border: "border-amber-200/80",
  },
  action_concept: {
    badge: "bg-sky-100 text-sky-900 border-sky-200",
    border: "border-sky-200/80",
  },
  grammar_pattern: {
    badge: "bg-violet-100 text-violet-900 border-violet-200",
    border: "border-violet-200/80",
  },
  situation: {
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    border: "border-emerald-200/80",
  },
  conversation: {
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    border: "border-rose-200/80",
  },
};

const LEVEL_ACCENTS: Record<string, string> = {
  L1: "from-amber-500 to-orange-500",
  L2: "from-sky-500 to-indigo-500",
  L3: "from-emerald-500 to-teal-500",
};

function TeachingCardSummary({ card }: { card: TeachingCard }) {
  const style = CARD_TYPE_STYLES[card.card_type];
  const typeLabel = CARD_TYPE_LABELS[card.card_type];

  return (
    <article
      data-card-id={card.card_id}
      data-card-type={card.card_type}
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${style.border}`}
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
            {card.card_id}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-extrabold ${style.badge}`}
          >
            {typeLabel}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {card.back.target_vocabulary.map((word) => (
            <span
              key={word}
              className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-950"
            >
              {word}
            </span>
          ))}
        </div>

        <p className="mb-4 text-sm leading-relaxed font-semibold text-slate-800">
          {card.back.main_dialogue}
        </p>
      </div>

      <div className="border-t border-slate-100 pt-3">
        <div className="mb-1.5 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
          Taxonomy Links
        </div>
        <div className="flex flex-wrap gap-1.5">
          {card.taxonomy_refs.map((refId) => {
            const node = getTaxonomyItem(refId);
            return (
              <span
                key={refId}
                title={
                  node
                    ? `${LIBRARY_LABELS[node.library]}: ${node.label}`
                    : refId
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
              >
                <span className="font-mono text-[10px] text-slate-500">
                  {refId}
                </span>
                {node ? <span>· {node.label}</span> : null}
              </span>
            );
          })}
        </div>
      </div>
    </article>
  );
}

function UnitCardBrowser({ unit }: { unit: EnglishUnit }) {
  return (
    <section
      id={`unit-${unit.unit_id}`}
      aria-labelledby={`heading-${unit.unit_id}`}
      className="rounded-[28px] border border-amber-200/80 bg-white/95 p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-500 px-3 py-1 font-mono text-xs font-black text-white">
              {unit.unit_id}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              {unit.level} Unit
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              {unit.card_size} · {unit.print_layout}
            </span>
          </div>
          <h3
            id={`heading-${unit.unit_id}`}
            className="text-2xl font-black text-slate-950"
          >
            {unit.title}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
          <b className="block text-lg font-black text-amber-700">
            {unit.cards.length}
          </b>
          <span className="text-xs font-bold text-slate-500">
            Teaching Cards
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {unit.cards.map((card) => (
          <TeachingCardSummary key={card.card_id} card={card} />
        ))}
      </div>
    </section>
  );
}

export function EnglishLevelHub() {
  const levels = getAcquisitionLevels();
  const categories = getAllCategories();
  const unitsByLevel = new Map(
    levels.map((level) => [level.id, getUnitsByLevel(level.id)])
  );
  const activeUnits = levels.flatMap(
    (level) => unitsByLevel.get(level.id) ?? []
  );

  return (
    <div
      className="home-sky-bg min-h-screen pb-16 text-slate-900"
      data-english-hub="true"
    >
      {/* ── Glassmorphic Topbar ── */}
      <div
        dir="rtl"
        lang="ar"
        className="sticky top-0 z-40 border-b border-slate-900/10 bg-white/75 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-lg font-black text-slate-900 transition hover:opacity-85"
              title="العودة إلى بوابة أُسُس"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-base text-white shadow-sm">
                💬
              </span>
              <span>أُسُس</span>
            </Link>
            <span className="font-bold text-slate-300">/</span>
            <Breadcrumbs
              segments={[
                { label: "الرئيسية", href: "/" },
                { label: "المحادثة الإنجليزية" },
              ]}
              listClassName="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500"
              activeItemClassName="text-amber-700 font-extrabold"
              linkClassName="hover:text-slate-900 transition"
            />
          </div>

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
        </div>
      </div>

      {/* ── Airy Hero (English Curriculum Content) ── */}
      <header
        dir="ltr"
        lang="en"
        className="mx-auto max-w-4xl px-4 pt-9 pb-6 text-center sm:pt-12 sm:pb-8"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-amber-800 shadow-sm">
          <span aria-hidden="true">💬</span>
          <span>Spoken English Acquisition</span>
          <span className="text-amber-300">•</span>
          <span>{MASTER_TAXONOMY.dialect}</span>
          <span className="text-amber-300">•</span>
          <span>Ages {MASTER_TAXONOMY.age_band}</span>
        </div>

        <h1 className="mb-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
          <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
            Spoken English Curriculum
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
          An oral-first acquisition pathway for pre-literacy children, moving
          from comprehensible input to spontaneous American English speech
          through double-sided A6 Teaching Cards.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <div className="min-w-[124px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-amber-700">
              {levels.length}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              Acquisition Levels
            </span>
          </div>
          <div className="min-w-[124px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-orange-700">
              {LIBRARY_IDS.length} · {categories.length}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              Libraries &amp; Categories
            </span>
          </div>
          <div className="min-w-[124px] rounded-2xl border border-slate-900/10 bg-white/90 px-4 py-2 text-center shadow-xs">
            <b className="block text-base font-black text-emerald-700">
              {MASTER_TAXONOMY.items.length}
            </b>
            <span className="text-[11px] font-semibold text-slate-500">
              Taxonomy Nodes
            </span>
          </div>
        </div>
      </header>

      <main
        dir="ltr"
        lang="en"
        className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6"
      >
        {/* ── Acquisition Levels ── */}
        <section aria-labelledby="acquisition-levels-heading">
          <div className="mb-5">
            <h2
              id="acquisition-levels-heading"
              className="text-2xl font-black text-slate-900"
            >
              Acquisition Levels
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Three sequential tiers from zero-English comprehension to
              spontaneous conversation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {levels.map((level) => {
              const units = unitsByLevel.get(level.id) ?? [];
              const gradient =
                LEVEL_ACCENTS[level.id] ?? "from-slate-500 to-slate-600";
              const unitCountLabel =
                units.length === 0
                  ? "Planned"
                  : units.length === 1
                    ? "1 Active Unit"
                    : `${units.length} Active Units`;
              return (
                <div
                  key={level.id}
                  data-level-id={level.id}
                  className="flex flex-col justify-between rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full bg-gradient-to-r px-3.5 py-1 text-xs font-black text-white shadow-xs ${gradient}`}
                      >
                        {level.id}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                        {unitCountLabel}
                      </span>
                    </div>
                    <h3 className="mb-2 text-xl font-black text-slate-950">
                      {level.name}
                    </h3>
                    <p className="text-sm leading-relaxed font-medium text-slate-600">
                      {level.focus}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    {units.length > 0 ? (
                      <a
                        href={`#unit-${units[0].unit_id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-amber-700"
                      >
                        <span>Browse {units[0].title}</span>
                      </a>
                    ) : (
                      <span className="text-xs font-bold text-slate-400">
                        Units authoring after Pilot Unit 1
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Active Units Browser ── */}
        {activeUnits.map((unit) => (
          <UnitCardBrowser key={unit.unit_id} unit={unit} />
        ))}

        {/* ── Master Curriculum Taxonomy Libraries ── */}
        <section
          aria-labelledby="taxonomy-libraries-heading"
          className="rounded-[28px] border border-slate-200/80 bg-white/95 p-6 shadow-sm sm:p-8"
        >
          <div className="mb-6">
            <h2
              id="taxonomy-libraries-heading"
              className="text-2xl font-black text-slate-900"
            >
              Master Curriculum Taxonomy
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {LIBRARY_IDS.length} libraries · {categories.length} canonical
              categories · {MASTER_TAXONOMY.items.length} cross-linked items
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {LIBRARY_IDS.map((libId) => {
              const libCategories = MASTER_TAXONOMY.libraries[libId];
              return (
                <div
                  key={libId}
                  data-library-id={libId}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-base font-black text-slate-900">
                      {LIBRARY_LABELS[libId]}
                    </h3>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-2xs">
                      {libCategories.length} categories
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {libCategories.map((cat) => (
                      <span
                        key={cat.id}
                        className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        {cat.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
