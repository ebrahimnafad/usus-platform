import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ArrowRightIcon } from "@/components/studio/icons";
import { ENGLISH_UNITS, getEnglishUnit } from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { EnglishTeacherSheetToolbar } from "@/components/english/EnglishTeacherSheetToolbar";
import { EnglishTeacherAudioPlayer } from "@/components/english/EnglishTeacherAudioPlayer";
import { resolveEnglishAudioUrl } from "@/lib/english-audio";
import { resolveQrOrigin } from "@/lib/qr";

interface PageProps {
  params: Promise<{ unitId: string }>;
  searchParams?: Promise<{ mode?: string; play?: string }>;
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
    return { title: "Teacher Sheet Not Found — أُسُس" };
  }
  return {
    title: `أُسُس — Teacher Sheet: ${unit.unit_id} (${unit.title})`,
    description: `Printable A4 Teacher Sheet for ${unit.title} (${unit.unit_id}) with American English IPA, audio references, TPR guidance, and card anchors.`,
  };
}

export default async function EnglishTeacherSheetPage({
  params,
  searchParams,
}: PageProps): Promise<React.ReactElement> {
  const { unitId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const dashboardOnly = resolvedSearchParams?.mode === "dashboard";
  const playCardId = resolvedSearchParams?.play?.trim() || undefined;
  const qrOrigin = resolveQrOrigin();
  const unit = getEnglishUnit(unitId);
  if (!unit) {
    notFound();
  }

  return (
    <div className="home-sky-bg min-h-screen pb-14 text-slate-900 print:min-h-0 print:bg-white print:pb-0">
      {/* ── Glassmorphic Topbar (hidden on print) ── */}
      <div
        dir="rtl"
        lang="ar"
        className="no-print sticky top-0 z-40 border-b border-slate-900/10 bg-white/80 backdrop-blur-md"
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
                { label: "المحادثة الإنجليزية", href: "/english" },
                { label: `${unit.unit_id} · ورقة المعلمة` },
              ]}
              listClassName="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500"
              activeItemClassName="text-amber-700 font-extrabold"
              linkClassName="hover:text-slate-900 transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <EnglishTeacherSheetToolbar
              unit={unit}
              showViewModeToggle
              teacherSheetMode={dashboardOnly ? "dashboard" : "full"}
            />
            <Link
              href="/english"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <ArrowRightIcon size={14} />
              <span>العودة للوحدة</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Printable A4 Teacher Sheet ── */}
      <main className="px-3 pt-6 sm:px-6 print:p-0">
        <PrintableEnglishTeacherSheet
          unit={unit}
          qrOrigin={qrOrigin}
          dashboardOnly={dashboardOnly}
          renderCardAudio={(card) => (
            <EnglishTeacherAudioPlayer
              cardId={card.card_id}
              audioRef={card.teacher_sheet.audio_ref}
              audioSrc={resolveEnglishAudioUrl(card.teacher_sheet.audio_ref)}
              mainDialogue={card.back.main_dialogue}
              autoPlay={playCardId === card.card_id}
            />
          )}
        />
      </main>
    </div>
  );
}
