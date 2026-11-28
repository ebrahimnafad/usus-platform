/**
 * Server-safe Teaching Card face components (no "use client", no hooks).
 *
 * Extracted from TeachingCardView so that server-side renderers
 * (API routes, RSC) can import them without crossing the client boundary.
 * TeachingCardView.tsx re-exports these for the interactive card UI.
 */
import React from "react";
import { CARD_TYPE_LABELS } from "@/curriculum/english-catalog";
import type {
  EnglishCardType,
  TeachingCard,
  TeachingCardStepIcon,
} from "@/domain/english-types";

/** Which face of a teaching card is currently shown. */
export type CardFaceSide = "front" | "back";
import { buildEnglishTeacherSheetQrUrl } from "@/lib/qr";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";
import { QrCodeSvg } from "@/components/worksheet/WorksheetHeaderQrCodes";

const CARD_TYPE_STYLES: Record<
  EnglishCardType,
  { strip: string; badge: string }
> = {
  vocabulary: {
    strip: "bg-amber-400",
    badge: "bg-amber-100 text-amber-900",
  },
  action_concept: {
    strip: "bg-sky-500",
    badge: "bg-sky-100 text-sky-900",
  },
  grammar_pattern: {
    strip: "bg-violet-500",
    badge: "bg-violet-100 text-violet-900",
  },
  situation: {
    strip: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-900",
  },
  conversation: {
    strip: "bg-rose-500",
    badge: "bg-rose-100 text-rose-900",
  },
};

export function TeachingCardFrontFace({
  card,
  imageSrc,
}: {
  card: TeachingCard;
  imageSrc?: string;
}): React.ReactElement {
  return (
    <div
      data-card-face="front"
      data-card-id={card.card_id}
      className="relative flex aspect-[105/148] w-full flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-3 shadow-xs"
    >
      <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={card.front.illustration_brief}
            data-card-art="webp"
            className="h-full w-full rounded-xl object-cover"
          />
        ) : (
          <TeachingCardIllustration cardId={card.card_id} />
        )}
      </div>
      <div className="mt-2 flex justify-end">
        <span className="rounded-md bg-slate-100/90 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-slate-600">
          {card.front.corner_id}
        </span>
      </div>
    </div>
  );
}

function StepPictogram({
  icon,
}: {
  icon: TeachingCardStepIcon;
}): React.ReactElement {
  const baseProps = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "h-[18px] w-[18px] shrink-0 text-emerald-700",
  };

  switch (icon) {
    case "point":
      return (
        <svg {...baseProps}>
          <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" />
          <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </svg>
      );
    case "move":
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="5" r="2" />
          <path d="m7 9 5 2 5-2" />
          <path d="M12 11v5l-3 5" />
          <path d="m12 16 3 5" />
        </svg>
      );
    case "ball":
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M5.5 7.5c3.5 1.5 9.5 1.5 13 0" />
          <path d="M5.5 16.5c3.5-1.5 9.5-1.5 13 0" />
        </svg>
      );
    case "book":
      return (
        <svg {...baseProps}>
          <path d="M2 6s3-2 10 0c7-2 10 0 10 0v13s-3-2-10 0c-7-2-10 0-10 0Z" />
          <path d="M12 6v13" />
        </svg>
      );
    case "switch":
      return (
        <svg {...baseProps}>
          <path d="m17 2 4 4-4 4" />
          <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
          <path d="m7 22-4-4 4-4" />
          <path d="M21 13v1a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case "cup":
      return (
        <svg {...baseProps}>
          <path d="M6 4h12l-1.5 15a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8L6 4Z" />
          <path d="M7 9h10" />
        </svg>
      );
    case "apple":
      return (
        <svg {...baseProps}>
          <path d="M12 7c-2.5-2-6-1-6 3.5C6 15 8.5 20 12 20s6-5 6-9.5C18 6 14.5 5 12 7Z" />
          <path d="M12 7V4" />
          <path d="M12 5c1.5-1.5 3-1 3.5 0" />
        </svg>
      );
    case "wave":
      return (
        <svg {...baseProps}>
          <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
          <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          <path d="M3 7c0-1.5.8-2.8 2-3.5" />
        </svg>
      );
    case "chair":
      return (
        <svg {...baseProps}>
          <path d="M7 4v9h10" />
          <path d="M7 13v7" />
          <path d="M17 13v7" />
          <path d="M7 8h8" />
        </svg>
      );
    case "say":
    default:
      return (
        <svg {...baseProps}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
}

export function TeachingCardBackFace({
  card,
  unitId,
  qrOrigin,
}: {
  card: TeachingCard;
  unitId?: string;
  qrOrigin?: string;
}): React.ReactElement {
  const qrValue = unitId
    ? buildEnglishTeacherSheetQrUrl({
        origin: qrOrigin,
        unitId,
        cardId: card.card_id,
      })
    : card.back.qr_target;
  const typeStyle = CARD_TYPE_STYLES[card.card_type];
  const isPatternCard = card.card_type === "grammar_pattern";
  const formattedCardId = card.card_id.replace(/-/g, " · ");
  const playSteps = card.back.play_steps;

  const patternChips =
    card.back.pattern_chips && card.back.pattern_chips.length > 0
      ? card.back.pattern_chips
      : card.back.target_vocabulary.map((pattern, idx) => ({
          role: idx === 0 ? "PATTERN 1" : "PATTERN 2",
          pattern,
        }));

  const supportSteps = card.back.support_ladder.steps;
  const silentTip = card.back.support_ladder.silent_tip;

  return (
    <div
      dir="ltr"
      lang="en"
      data-card-face="back"
      data-card-id={card.card_id}
      className="relative flex aspect-[105/148] w-full flex-col justify-between rounded-2xl border border-amber-200/80 bg-[#FFFDF6] p-2 pt-2.5 text-left shadow-xs"
    >
      <div
        data-card-type-accent={card.card_type}
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 rounded-t-2xl ${typeStyle.strip}`}
      />

      {/* Top Header + Zone 1 + Zone 2 + Zone 3 */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-slate-200/90 bg-white px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-slate-700">
            {formattedCardId}
          </span>
          <span
            data-card-type-badge={typeStyle.badge}
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${typeStyle.badge}`}
          >
            {CARD_TYPE_LABELS[card.card_type]}
          </span>
        </div>

        {/* Zone 1: TODAY'S WORDS or TODAY'S PATTERNS */}
        <div className="flex flex-col items-center gap-1">
          <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wider text-white uppercase">
            {isPatternCard ? "TODAY'S PATTERNS" : "TODAY'S WORDS"}
          </span>

          {isPatternCard ? (
            <div className="grid w-full grid-cols-2 gap-1.5">
              {patternChips.map((chip) => (
                <div
                  key={`${chip.role}-${chip.pattern}`}
                  className="rounded-xl border border-violet-200/80 bg-violet-100/80 px-2 py-0.5 text-center"
                >
                  <div className="text-[9px] leading-tight font-extrabold tracking-wider text-violet-700 uppercase">
                    {chip.role}
                  </div>
                  <div className="text-[12.5px] leading-tight font-extrabold text-violet-950">
                    {chip.pattern}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-1">
              {card.back.target_vocabulary.map((word) => (
                <span
                  key={word}
                  className="rounded-full border border-amber-200/70 bg-amber-100/90 px-3 py-0.5 text-[13.5px] leading-tight font-extrabold text-amber-950"
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Zone 2: SAY IT */}
        <div className="flex items-center gap-2 rounded-xl border border-sky-200/70 bg-sky-50/90 px-2 py-1">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-sky-600"
          >
            <path d="m3 11 18-5v12L3 14v-3z" />
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
          </svg>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] leading-tight font-extrabold tracking-wider text-sky-700 uppercase">
              SAY IT
            </div>
            <p className="text-[12px] leading-tight font-extrabold text-slate-900">
              {card.back.main_dialogue}
            </p>
          </div>
        </div>

        {/* Zone 3: LET'S PLAY (3-step sequence) */}
        <div className="space-y-0.5">
          <span className="inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wider text-white uppercase">
            LET&apos;S PLAY
          </span>
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white/95 px-2 py-0.5">
            {playSteps.slice(0, 3).map((step, index) => (
              <div
                key={`${step.label}-${index}`}
                className="flex items-center gap-1.5 py-0.5"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[9.5px] font-extrabold text-white">
                  {index + 1}
                </span>
                <StepPictogram icon={step.icon ?? "point"} />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="text-[11px] leading-tight font-extrabold text-emerald-950">
                    {step.label}
                  </div>
                  <div className="text-[10.5px] leading-tight text-slate-700">
                    {step.prompt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone 4: GROW THE LANGUAGE + Adult Guidance Footer & QR */}
      <div className="mt-1 space-y-0.5">
        <div
          data-response-cues="true"
          className={`rounded-xl border px-2 py-1 ${
            isPatternCard
              ? "border-violet-200/80 bg-violet-50/90"
              : "border-amber-200/80 bg-amber-50/90"
          }`}
        >
          <div
            className={`flex items-center gap-1 text-[9px] leading-tight font-extrabold tracking-wider uppercase ${
              isPatternCard ? "text-violet-700" : "text-orange-700"
            }`}
          >
            <span aria-hidden="true">{isPatternCard ? "★" : "♥"}</span>
            <span>GROW THE LANGUAGE</span>
          </div>
          <div className="mt-0.5 text-[11px] leading-tight font-extrabold text-slate-900">
            {supportSteps.join(" → ")}
          </div>
          <div className="mt-0.5 text-[10px] leading-tight italic text-slate-600">
            {silentTip}
          </div>
        </div>

        <div className="flex items-end justify-between gap-2 pt-0.5">
          <span className="text-[10px] font-bold text-slate-600">
            Adult Guidance
          </span>
          <div
            data-qr-slot="true"
            data-qr-target={qrValue}
            title={qrValue}
            className="shrink-0 rounded-lg border border-slate-200 bg-white p-0.5"
          >
            <QrCodeSvg
              value={qrValue}
              sizePx={32}
              quietZone={0}
              ariaLabel={`QR code for ${card.card_id}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
