/**
 * Server-safe Teaching Card face components (no "use client", no hooks).
 *
 * Extracted from TeachingCardView so that server-side renderers
 * (API routes, RSC) can import them without crossing the client boundary.
 * TeachingCardView.tsx re-exports these for the interactive card UI.
 */
import React from "react";
import { CARD_TYPE_LABELS } from "@/curriculum/english-catalog";
import type { EnglishCardType, TeachingCard } from "@/domain/english-types";

/** Which face of a teaching card is currently shown. */
export type CardFaceSide = "front" | "back";
import { buildEnglishTeacherSheetQrUrl, generateQrSvgPath } from "@/lib/qr";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";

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

export function TeachingCardBackFace({
  card,
  unitId,
  qrOrigin,
  qrUrl,
}: {
  card: TeachingCard;
  unitId?: string;
  qrOrigin?: string;
  qrUrl?: string;
}): React.ReactElement {
  const qrValue =
    qrUrl ??
    (unitId
      ? buildEnglishTeacherSheetQrUrl({
          origin: qrOrigin,
          unitId,
          cardId: card.card_id,
        })
      : card.back.qr_target);
  const qr = generateQrSvgPath(qrValue);
  const typeStyle = CARD_TYPE_STYLES[card.card_type];

  return (
    <div
      dir="ltr"
      lang="en"
      data-card-face="back"
      data-card-id={card.card_id}
      className="relative flex aspect-[105/148] w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 pt-4 text-left shadow-xs"
    >
      <div
        data-card-type-accent={card.card_type}
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 ${typeStyle.strip}`}
      />
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
          <span className="font-mono text-[11px] font-bold text-slate-700">
            {card.card_id}
          </span>
          <span
            data-card-type-badge={typeStyle.badge}
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${typeStyle.badge}`}
          >
            {CARD_TYPE_LABELS[card.card_type]}
          </span>
        </div>

        <div>
          <div className="text-[10px] font-extrabold tracking-wide text-amber-700 uppercase">
            Target Vocabulary
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {card.back.target_vocabulary.map((word) => (
              <span
                key={word}
                className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-950"
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase">
            Main Dialogue
          </div>
          <p className="text-xs leading-snug font-bold text-slate-900">
            {card.back.main_dialogue}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-1.5 text-[11px] leading-snug">
          <div>
            <span className="font-extrabold text-sky-800">
              Explore &amp; Discover:{" "}
            </span>
            <span className="text-slate-700">
              {card.back.explore_and_discover}
            </span>
          </div>
          <div>
            <span className="font-extrabold text-emerald-800">
              Personal Connection:{" "}
            </span>
            <span className="text-slate-700">
              {card.back.personal_connection}
            </span>
          </div>
          <div>
            <span className="font-extrabold text-violet-800">
              Language Expansion:{" "}
            </span>
            <span className="text-slate-700">
              {card.back.language_expansion}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-end justify-between gap-2 border-t border-slate-100 pt-2">
        <div
          data-response-cues="true"
          className="flex-1 space-y-0.5 text-[10px] leading-tight text-slate-600"
        >
          <div>
            <strong className="text-slate-800">Silent / Arabic:</strong>{" "}
            {card.back.response_cues.silent_or_arabic}
          </div>
          <div>
            <strong className="text-slate-800">Single Word:</strong>{" "}
            {card.back.response_cues.single_word}
          </div>
          <div>
            <strong className="text-slate-800">Full Phrase:</strong>{" "}
            {card.back.response_cues.full_phrase}
          </div>
        </div>

        <div
          data-qr-slot="true"
          data-qr-target={qrValue}
          title={qrValue}
          className="shrink-0 rounded-lg border border-slate-200 bg-white p-1"
        >
          <svg
            width="42"
            height="42"
            viewBox={`0 0 ${qr.size} ${qr.size}`}
            aria-label={`QR code for ${card.card_id}`}
          >
            <path d={qr.path} fill="#0f172a" />
          </svg>
        </div>
      </div>
    </div>
  );
}
