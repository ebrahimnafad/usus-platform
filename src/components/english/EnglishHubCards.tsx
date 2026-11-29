import React from "react";
import { BidiText, LtrIsolate } from "@/components/english/bidi-text";
import type { AcquisitionLevelId } from "@/domain/english-types";

export interface CardPalette {
  artGradient: string;
  badgeBg: string;
  borderHover: string;
  glowShadow: string;
  buttonBg: string;
  titleText: string;
  subtitleText: string;
}

export const LEVEL_THEME: Record<
  AcquisitionLevelId,
  CardPalette & { orderLabelAr: string }
> = {
  L1: {
    orderLabelAr: "المستوى الأول",
    artGradient: "radial-gradient(circle at 50% 40%, #FEF3C7, #E2EEF6)",
    badgeBg: "bg-amber-500",
    borderHover: "hover:border-amber-300",
    glowShadow: "hover:shadow-[0_32px_60px_-24px_rgba(217,119,6,0.35)]",
    buttonBg:
      "bg-amber-600 hover:bg-amber-700 shadow-[0_12px_22px_-10px_rgba(217,119,6,0.7)]",
    titleText: "text-amber-950",
    subtitleText: "text-amber-700",
  },
  L2: {
    orderLabelAr: "المستوى الثاني",
    artGradient: "radial-gradient(circle at 50% 40%, #E0F2FE, #DCEAF5)",
    badgeBg: "bg-sky-500",
    borderHover: "hover:border-sky-300",
    glowShadow: "hover:shadow-[0_32px_60px_-24px_rgba(2,132,199,0.35)]",
    buttonBg:
      "bg-sky-600 hover:bg-sky-700 shadow-[0_12px_22px_-10px_rgba(2,132,199,0.7)]",
    titleText: "text-sky-950",
    subtitleText: "text-sky-700",
  },
  L3: {
    orderLabelAr: "المستوى الثالث",
    artGradient: "radial-gradient(circle at 50% 40%, #D1FAE5, #E2EEF6)",
    badgeBg: "bg-emerald-500",
    borderHover: "hover:border-emerald-300",
    glowShadow: "hover:shadow-[0_32px_60px_-24px_rgba(5,150,105,0.35)]",
    buttonBg:
      "bg-emerald-600 hover:bg-emerald-700 shadow-[0_12px_22px_-10px_rgba(5,150,105,0.7)]",
    titleText: "text-emerald-950",
    subtitleText: "text-emerald-700",
  },
};

export const UNIT_CARD_THEME: CardPalette = {
  artGradient: "radial-gradient(circle at 50% 40%, #FFEDD5, #E2EEF6)",
  badgeBg: "bg-orange-500",
  borderHover: "hover:border-orange-300",
  glowShadow: "hover:shadow-[0_32px_60px_-24px_rgba(234,88,12,0.35)]",
  buttonBg:
    "bg-orange-600 hover:bg-orange-700 shadow-[0_12px_22px_-10px_rgba(234,88,12,0.7)]",
  titleText: "text-orange-950",
  subtitleText: "text-orange-700",
};

export const PLANNED_UNIT_CARD_THEME: CardPalette = {
  artGradient: "radial-gradient(circle at 50% 40%, #F1F5F9, #E2E8F0)",
  badgeBg: "bg-slate-600",
  borderHover: "hover:border-slate-300",
  glowShadow: "",
  buttonBg: "bg-slate-200",
  titleText: "text-slate-700",
  subtitleText: "text-slate-500",
};

export interface EnglishHubCardShellProps {
  id?: string;
  dataAttributes: Record<string, string>;
  palette: CardPalette;
  badgeContent: React.ReactNode;
  statContent: React.ReactNode;
  visualContent: React.ReactNode;
  titleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  ctaContent: React.ReactNode;
}

/** Shared curved-lip card shell used by Acquisition Level cards and Unit summary cards. */
export function EnglishHubCardShell({
  id,
  dataAttributes,
  palette,
  badgeContent,
  statContent,
  visualContent,
  titleAr,
  subtitleEn,
  descriptionAr,
  ctaContent,
}: EnglishHubCardShellProps): React.ReactElement {
  return (
    <div
      id={id}
      {...dataAttributes}
      className={`group relative flex flex-col overflow-hidden rounded-[32px] border border-white/80 bg-white shadow-[0_24px_48px_-24px_rgba(30,60,100,0.38)] transition-all duration-300 hover:-translate-y-1 ${palette.borderHover} ${palette.glowShadow}`}
    >
      {/* Pastel Art Header matching GradeCard */}
      <div
        className="relative flex h-40 w-full flex-col justify-between overflow-hidden rounded-t-[32px] px-5 pt-4 pb-8"
        style={{ background: palette.artGradient }}
      >
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-black text-white shadow-xs ${palette.badgeBg}`}
          >
            {badgeContent}
          </span>

          <div className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold text-slate-700 shadow-2xs">
            {statContent}
          </div>
        </div>

        <div className="relative z-10 flex flex-1 items-center justify-center pt-1 transition-transform duration-200 group-hover:scale-105">
          {visualContent}
        </div>
      </div>

      {/* Curved Lip Body */}
      <div className="home-card-lip relative flex flex-1 flex-col justify-between bg-white px-6 pt-1 pb-6">
        <div>
          <h3 className={`mb-1 text-xl font-black ${palette.titleText}`}>
            {titleAr}
          </h3>
          <p
            className={`mb-1.5 text-xs font-extrabold ${palette.subtitleText}`}
          >
            <LtrIsolate lang="en">{subtitleEn}</LtrIsolate>
          </p>
          <p className="mb-5 line-clamp-2 text-xs leading-relaxed font-semibold text-slate-600">
            <BidiText text={descriptionAr} />
          </p>
        </div>

        {ctaContent}
      </div>
    </div>
  );
}
