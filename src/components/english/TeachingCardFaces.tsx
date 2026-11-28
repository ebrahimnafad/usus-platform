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

interface CardTypeEditorialStyle {
  strip: string;
  badge: string;
  eyebrow: string;
  chip: string;
  heroBox: string;
  heroIcon: string;
  stepCircle: string;
  stepLeadPill: string;
  stepIcon: string;
  rung2: string;
  rung3: string;
  speakerA: string;
}

const CARD_TYPE_STYLES: Record<EnglishCardType, CardTypeEditorialStyle> = {
  vocabulary: {
    strip: "bg-amber-500",
    badge: "bg-amber-100 text-amber-900 border border-amber-200/80",
    eyebrow: "text-amber-800",
    chip: "border-amber-200/80 bg-[#F8F5EC] text-amber-950",
    heroBox: "border-l-amber-500 border-amber-200/70 bg-amber-50/45",
    heroIcon: "text-amber-700",
    stepCircle: "bg-amber-600 text-white",
    stepLeadPill: "border-amber-200/80 bg-[#F8F5EC] text-amber-950",
    stepIcon: "text-amber-700",
    rung2: "border-amber-200/90 bg-amber-50/70 text-amber-950",
    rung3: "border-amber-400 bg-amber-100/90 text-amber-950",
    speakerA: "bg-amber-600 text-white",
  },
  action_concept: {
    strip: "bg-sky-500",
    badge: "bg-sky-100 text-sky-900 border border-sky-200/80",
    eyebrow: "text-sky-800",
    chip: "border-sky-200/80 bg-[#F8F5EC] text-sky-950",
    heroBox: "border-l-sky-500 border-sky-200/70 bg-sky-50/45",
    heroIcon: "text-sky-700",
    stepCircle: "bg-sky-600 text-white",
    stepLeadPill: "border-sky-200/80 bg-[#F8F5EC] text-sky-950",
    stepIcon: "text-sky-700",
    rung2: "border-sky-200/90 bg-sky-50/70 text-sky-950",
    rung3: "border-sky-400 bg-sky-100/90 text-sky-950",
    speakerA: "bg-sky-600 text-white",
  },
  grammar_pattern: {
    strip: "bg-violet-500",
    badge: "bg-violet-100 text-violet-900 border border-violet-200/80",
    eyebrow: "text-violet-800",
    chip: "border-violet-200/80 bg-[#F8F5EC] text-violet-950",
    heroBox: "border-l-violet-500 border-violet-200/70 bg-violet-50/45",
    heroIcon: "text-violet-700",
    stepCircle: "bg-violet-600 text-white",
    stepLeadPill: "border-violet-200/80 bg-[#F8F5EC] text-violet-950",
    stepIcon: "text-violet-700",
    rung2: "border-violet-200/90 bg-violet-50/70 text-violet-950",
    rung3: "border-violet-400 bg-violet-100/90 text-violet-950",
    speakerA: "bg-violet-600 text-white",
  },
  situation: {
    strip: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-900 border border-emerald-200/80",
    eyebrow: "text-emerald-800",
    chip: "border-emerald-200/80 bg-[#F8F5EC] text-emerald-950",
    heroBox: "border-l-emerald-500 border-emerald-200/70 bg-emerald-50/45",
    heroIcon: "text-emerald-700",
    stepCircle: "bg-emerald-600 text-white",
    stepLeadPill: "border-emerald-200/80 bg-[#F8F5EC] text-emerald-950",
    stepIcon: "text-emerald-700",
    rung2: "border-emerald-200/90 bg-emerald-50/70 text-emerald-950",
    rung3: "border-emerald-400 bg-emerald-100/90 text-emerald-950",
    speakerA: "bg-emerald-600 text-white",
  },
  conversation: {
    strip: "bg-rose-500",
    badge: "bg-rose-100 text-rose-900 border border-rose-200/80",
    eyebrow: "text-rose-800",
    chip: "border-rose-200/80 bg-[#F8F5EC] text-rose-950",
    heroBox: "border-l-rose-500 border-rose-200/70 bg-rose-50/45",
    heroIcon: "text-rose-700",
    stepCircle: "bg-rose-600 text-white",
    stepLeadPill: "border-rose-200/80 bg-[#F8F5EC] text-rose-950",
    stepIcon: "text-rose-700",
    rung2: "border-rose-200/90 bg-rose-50/70 text-rose-950",
    rung3: "border-rose-400 bg-rose-100/90 text-rose-950",
    speakerA: "bg-rose-600 text-white",
  },
};

interface DialogueTurn {
  speaker: "A" | "B";
  text: string;
}

/**
 * Detect `A:` / `B:` speaker turns in `main_dialogue` so conversation cards
 * render as distinct speaker rows without altering plain-text curriculum JSON.
 */
function parseDialogueTurns(dialogue: string): DialogueTurn[] | null {
  const markerRe = /(?:^|\s)([AB]):\s*/g;
  const matches = Array.from(dialogue.matchAll(markerRe));
  if (matches.length < 2) {
    return null;
  }

  const turns: DialogueTurn[] = [];
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const speaker = match[1] as "A" | "B";
    const start = (match.index ?? 0) + match[0].length;
    const end =
      i + 1 < matches.length
        ? (matches[i + 1].index ?? dialogue.length)
        : dialogue.length;
    const text = dialogue.slice(start, end).trim();
    if (text.length > 0) {
      turns.push({ speaker, text });
    }
  }
  return turns.length >= 2 ? turns : null;
}

const SUPPORT_RUNG_LABELS = ["① GESTURE", "② WORD", "③ PHRASE"] as const;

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
  className = "text-slate-700",
}: {
  icon: TeachingCardStepIcon;
  className?: string;
}): React.ReactElement {
  const baseProps = {
    width: 14,
    height: 14,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: `h-3.5 w-3.5 shrink-0 ${className}`,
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
        play: true,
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
  const dialogueTurns = parseDialogueTurns(card.back.main_dialogue);

  return (
    <div
      dir="ltr"
      lang="en"
      data-card-face="back"
      data-card-id={card.card_id}
      className="relative flex aspect-[105/148] w-full flex-col justify-between rounded-2xl border border-stone-300/80 bg-[#FFFDF6] p-2 pt-2.5 text-left shadow-xs"
    >
      <div
        data-card-type-accent={card.card_type}
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 rounded-t-2xl ${typeStyle.strip}`}
      />

      {/* Top Header + Zone 1 (Words/Patterns) + Zone 2 (Hero SAY IT) + Zone 3 (LET'S PLAY) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-stone-200/90 bg-white px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-wide text-slate-600">
            {formattedCardId}
          </span>
          <span
            data-card-type-badge={typeStyle.badge}
            className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${typeStyle.badge}`}
          >
            {CARD_TYPE_LABELS[card.card_type]}
          </span>
        </div>

        {/* Zone 1: TODAY'S WORDS or TODAY'S PATTERNS (compact strip) */}
        <div className="space-y-0.5">
          <div
            className={`text-center text-[8.5px] font-extrabold tracking-widest uppercase ${typeStyle.eyebrow}`}
          >
            {isPatternCard ? "TODAY'S PATTERNS" : "TODAY'S WORDS"}
          </div>

          {isPatternCard ? (
            <div className="grid w-full grid-cols-2 gap-1">
              {patternChips.map((chip) => (
                <div
                  key={`${chip.role}-${chip.pattern}`}
                  className={`rounded-lg border px-1.5 py-0.5 text-center ${typeStyle.chip}`}
                >
                  <div
                    className={`text-[8px] leading-tight font-extrabold tracking-wider uppercase ${typeStyle.eyebrow}`}
                  >
                    {chip.role}
                  </div>
                  <div className="text-[11.5px] leading-tight font-extrabold">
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
                  className={`rounded-full border px-2.5 py-0.5 text-[11.5px] leading-tight font-bold ${typeStyle.chip}`}
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Zone 2: SAY IT (Arm's-length Typographic Hero) */}
        <div
          className={`rounded-xl border border-l-4 px-2.5 py-1 ${typeStyle.heroBox}`}
        >
          <div
            className={`mb-0.5 flex items-center gap-1 text-[8.5px] leading-none font-extrabold tracking-widest uppercase ${typeStyle.eyebrow}`}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`h-3 w-3 shrink-0 ${typeStyle.heroIcon}`}
            >
              <path d="m3 11 18-5v12L3 14v-3z" />
              <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
            </svg>
            <span>SAY IT</span>
          </div>

          {dialogueTurns ? (
            <div className="space-y-0.5">
              {dialogueTurns.map((turn, idx) => (
                <div
                  key={`${turn.speaker}-${idx}`}
                  className="flex items-start gap-1.5"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold ${
                      turn.speaker === "A"
                        ? typeStyle.speakerA
                        : "border border-stone-300 bg-white text-slate-700"
                    }`}
                  >
                    {turn.speaker}
                  </span>
                  <span className="text-[12.5px] leading-snug font-extrabold text-slate-900">
                    {turn.text}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[14.5px] leading-snug font-extrabold text-slate-900">
              {card.back.main_dialogue}
            </p>
          )}
        </div>

        {/* Zone 3: LET'S PLAY (Single horizontal flow per step) */}
        <div className="space-y-0.5">
          <div
            className={`text-[8.5px] font-extrabold tracking-widest uppercase ${typeStyle.eyebrow}`}
          >
            LET&apos;S PLAY
          </div>
          <div className="divide-y divide-stone-100 rounded-xl border border-stone-200/90 bg-white px-2 py-0.5">
            {playSteps.slice(0, 3).map((step, index) => (
              <div
                key={`${step.label}-${index}`}
                className="flex items-center gap-2 py-0.5"
              >
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 ${typeStyle.stepLeadPill}`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8.5px] font-extrabold ${typeStyle.stepCircle}`}
                  >
                    {index + 1}
                  </span>
                  <StepPictogram
                    icon={step.icon ?? "point"}
                    className={typeStyle.stepIcon}
                  />
                  <span className="text-[10px] leading-none font-extrabold">
                    {step.label}
                  </span>
                </span>
                <span className="min-w-0 flex-1 text-[11px] leading-snug font-medium text-slate-800">
                  {step.prompt}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone 4: GROW THE LANGUAGE (3-Rung Stepping Stones) + Footer & QR */}
      <div className="mt-1 space-y-1">
        <div data-response-cues="true" className="space-y-0.5">
          <div
            className={`text-[8.5px] leading-none font-extrabold tracking-widest uppercase ${typeStyle.eyebrow}`}
          >
            GROW THE LANGUAGE
          </div>
          <div className="grid grid-cols-3 gap-1">
            {supportSteps.map((stepText, idx) => {
              const rungStyle =
                idx === 0
                  ? "border-stone-200/90 bg-[#F8F5EC]/80 text-slate-700"
                  : idx === 1
                    ? typeStyle.rung2
                    : typeStyle.rung3;
              return (
                <div
                  key={`${SUPPORT_RUNG_LABELS[idx]}-${stepText}`}
                  data-support-rung={idx + 1}
                  className={`rounded-lg border px-1.5 py-1 ${rungStyle}`}
                >
                  <div className="text-[7.5px] leading-none font-extrabold tracking-wider opacity-80">
                    {SUPPORT_RUNG_LABELS[idx]}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-tight font-extrabold">
                    {stepText}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-stone-200/80 pt-0.5">
          <div className="min-w-0">
            <div className="text-[10px] leading-tight font-extrabold text-slate-800">
              Teacher Sheet &amp; Audio
            </div>
            <div className="text-[8.5px] leading-tight font-medium text-slate-500">
              Scan for IPA, Audio &amp; Notes
            </div>
          </div>
          <div
            data-qr-slot="true"
            data-qr-target={qrValue}
            title={qrValue}
            className="shrink-0 rounded-lg border border-stone-200 bg-white p-0.5"
          >
            <QrCodeSvg
              value={qrValue}
              sizePx={40}
              quietZone={2}
              ariaLabel={`QR code for ${card.card_id}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
