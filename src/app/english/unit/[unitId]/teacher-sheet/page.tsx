import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRightIcon } from "@/components/studio/icons";
import { ENGLISH_UNITS, getEnglishUnit } from "@/curriculum/english-catalog";
import { LEVEL_THEME } from "@/components/english/EnglishHubCards";
import { EnglishTopbar } from "@/components/english/EnglishTopbar";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { EnglishTeacherSheetToolbar } from "@/components/english/EnglishTeacherSheetToolbar";
import { EnglishTeacherAudioPlayer } from "@/components/english/EnglishTeacherAudioPlayer";
import { resolveEnglishAudioUrl } from "@/lib/english-audio";
import { resolveQrOrigin } from "@/lib/qr";

interface PageProps {
  params: Promise<{ unitId: string }>;
  searchParams?: Promise<{ play?: string }>;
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
  const playCardId = resolvedSearchParams?.play?.trim() || undefined;
  const qrOrigin = resolveQrOrigin();
  const unit = getEnglishUnit(unitId);
  if (!unit) {
    notFound();
  }
  const levelOrderLabelAr = LEVEL_THEME[unit.level].orderLabelAr;

  return (
    <div className="home-sky-bg min-h-screen pb-14 text-slate-900 print:min-h-0 print:bg-white print:pb-0">
      <EnglishTopbar
        className="no-print"
        segments={[
          { label: "الرئيسية", href: "/" },
          { label: "المحادثة الإنجليزية", href: "/english" },
          {
            label: `${levelOrderLabelAr} (${unit.level})`,
            href: `/english/level/${unit.level}`,
          },
          {
            label: `${unit.title_ar} (${unit.unit_id})`,
            href: `/english/unit/${unit.unit_id}`,
          },
          { label: "دليل المعلمة" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <EnglishTeacherSheetToolbar unit={unit} />
            <Link
              href={`/english/unit/${unit.unit_id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <ArrowRightIcon size={14} />
              <span>العودة للوحدة</span>
            </Link>
          </div>
        }
      />

      {/* ── Printable A4 Teacher Sheet ── */}
      <main className="px-3 pt-6 sm:px-6 print:p-0">
        <PrintableEnglishTeacherSheet
          unit={unit}
          qrOrigin={qrOrigin}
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
