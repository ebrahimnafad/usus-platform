import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRightIcon } from "@/components/studio/icons";
import {
  ENGLISH_UNITS,
  getAcquisitionLevel,
  getEnglishUnit,
} from "@/curriculum/english-catalog";
import { BidiText, LtrIsolate } from "@/components/english/bidi-text";
import { LEVEL_THEME } from "@/components/english/EnglishHubCards";
import { EnglishTopbar } from "@/components/english/EnglishTopbar";
import { UnitCardDeck } from "@/components/english/TeachingCardView";
import { EnglishTeacherSheetToolbar } from "@/components/english/EnglishTeacherSheetToolbar";
import { getAvailableEnglishCardArtMap } from "@/lib/english-card-art";
import { formatEasternNumber } from "@/lib/numerals";

interface PageProps {
  params: Promise<{ unitId: string }>;
}

export async function generateStaticParams(): Promise<
  Array<{ unitId: string }>
> {
  return ENGLISH_UNITS.map((unit) => ({ unitId: unit.unit_id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { unitId } = await params;
  const unit = getEnglishUnit(unitId);
  if (!unit) {
    return { title: "الوحدة غير موجودة — أُسُس" };
  }
  return {
    title: `أُسُس — ${unit.title_ar} (${unit.title} · ${unit.unit_id})`,
    description: unit.description_ar,
  };
}

export default async function EnglishUnitPage({
  params,
}: PageProps): Promise<React.ReactElement> {
  const { unitId } = await params;
  const unit = getEnglishUnit(unitId);
  if (!unit) {
    notFound();
  }

  const level = getAcquisitionLevel(unit.level);
  const levelOrderLabelAr = LEVEL_THEME[unit.level].orderLabelAr;
  const cardArtMap = getAvailableEnglishCardArtMap(unit.cards);
  const sessionCount = unit.pacing?.length ?? 5;

  return (
    <div
      dir="rtl"
      lang="ar"
      data-english-unit-page={unit.unit_id}
      className="home-sky-bg min-h-screen pb-16 text-slate-900"
    >
      <EnglishTopbar
        segments={[
          { label: "الرئيسية", href: "/" },
          { label: "المحادثة الإنجليزية", href: "/english" },
          {
            label: `${levelOrderLabelAr} (${unit.level})`,
            href: `/english/level/${unit.level}`,
          },
          { label: `${unit.title_ar} (${unit.unit_id})` },
        ]}
        actions={
          <Link
            href={`/english/level/${unit.level}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <ArrowRightIcon size={14} />
            <span>وحدات {levelOrderLabelAr}</span>
          </Link>
        }
      />

      {/* ── Unit Deck Workspace ── */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <section
          id={`unit-${unit.unit_id}`}
          data-unit-id={unit.unit_id}
          aria-labelledby={`heading-${unit.unit_id}`}
          className="rounded-[28px] border border-amber-200/80 bg-white/95 p-6 shadow-sm sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <LtrIsolate className="rounded-full bg-orange-500 px-3 py-1 font-mono text-xs font-black text-white">
                  {unit.unit_id}
                </LtrIsolate>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                  {level?.name_ar ?? "المستوى الأول"} ·{" "}
                  <LtrIsolate lang="en">
                    {`${unit.level} (${level?.name ?? unit.level})`}
                  </LtrIsolate>
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  {formatEasternNumber(sessionCount)} جلسات •{" "}
                  {formatEasternNumber(unit.cards.length)} بطاقة (
                  <LtrIsolate>{unit.card_size}</LtrIsolate>)
                </span>
              </div>

              <h1
                id={`heading-${unit.unit_id}`}
                className="text-2xl font-black text-slate-950"
              >
                {unit.title_ar} —{" "}
                <LtrIsolate lang="en">{unit.title}</LtrIsolate>
              </h1>

              <p className="max-w-2xl text-xs leading-relaxed font-semibold text-slate-600 sm:text-sm">
                <BidiText text={unit.description_ar} />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <EnglishTeacherSheetToolbar
                unit={unit}
                defaultLayout="cards-2up-fold"
                buttonLabelAr="طباعة البطاقات (A6)"
              />
              <Link
                href={`/english/unit/${unit.unit_id}/teacher-sheet`}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-extrabold text-amber-950 shadow-2xs transition hover:bg-amber-100"
              >
                <span>
                  دليل المعلمة (<LtrIsolate>A4</LtrIsolate>)
                </span>
              </Link>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                <b className="block text-lg font-black text-amber-700">
                  {formatEasternNumber(unit.cards.length)}
                </b>
                <span className="text-xs font-bold text-slate-500">
                  بطاقة تعليمية
                </span>
              </div>
            </div>
          </div>

          <UnitCardDeck
            cards={unit.cards}
            unitId={unit.unit_id}
            cardArtMap={cardArtMap}
          />
        </section>
      </main>
    </div>
  );
}
