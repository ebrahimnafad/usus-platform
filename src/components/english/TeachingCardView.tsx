"use client";

import React, { useEffect, useState } from "react";
import {
  CARD_TYPE_LABELS,
  LIBRARY_LABELS,
  getTaxonomyItem,
} from "@/curriculum/english-catalog";
import type { TeachingCard } from "@/domain/english-types";
import { buildEnglishTeacherSheetQrUrl, generateQrSvgPath } from "@/lib/qr";
import { TeachingCardIllustration } from "@/components/english/TeachingCardIllustrations";

export type CardFaceSide = "front" | "back";

export function TeachingCardFrontFace({
  card,
}: {
  card: TeachingCard;
}): React.ReactElement {
  return (
    <div
      data-card-face="front"
      data-card-id={card.card_id}
      className="relative flex aspect-[105/148] w-full flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-3 shadow-xs"
    >
      <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl">
        <TeachingCardIllustration cardId={card.card_id} />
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

  return (
    <div
      dir="ltr"
      lang="en"
      data-card-face="back"
      data-card-id={card.card_id}
      className="flex aspect-[105/148] w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-xs"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
          <span className="font-mono text-[11px] font-bold text-slate-700">
            {card.card_id}
          </span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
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

function CardSideToggle({
  side,
  onSelect,
  ariaLabel,
  frontLabel,
  backLabel,
  size = "sm",
}: {
  side: CardFaceSide;
  onSelect: (next: CardFaceSide) => void;
  ariaLabel: string;
  frontLabel: string;
  backLabel: string;
  size?: "sm" | "md";
}): React.ReactElement {
  const containerPad = size === "sm" ? "p-0.5 text-[11px]" : "p-1 text-xs";
  const btnPad = size === "sm" ? "px-2.5 py-0.5" : "px-3.5 py-1";
  const activeShadow = size === "sm" ? "shadow-2xs" : "shadow-xs";
  const inactiveText =
    size === "sm"
      ? "text-slate-500 hover:text-slate-800"
      : "text-slate-600 hover:text-slate-900";

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex rounded-full border border-slate-200 bg-slate-100 font-bold ${containerPad}`}
    >
      {(
        [
          ["front", frontLabel],
          ["back", backLabel],
        ] as const
      ).map(([targetSide, label]) => (
        <button
          key={targetSide}
          type="button"
          onClick={() => onSelect(targetSide)}
          aria-pressed={side === targetSide}
          className={`rounded-full transition ${btnPad} ${
            side === targetSide
              ? `bg-white text-slate-900 ${activeShadow}`
              : inactiveText
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function TeachingCardView({
  card,
  unitId,
  qrOrigin,
  initialSide = "front",
  qrUrl,
}: {
  card: TeachingCard;
  unitId?: string;
  qrOrigin?: string;
  initialSide?: CardFaceSide;
  qrUrl?: string;
}): React.ReactElement {
  const [side, setSide] = useState<CardFaceSide>(initialSide);

  return (
    <div data-teaching-card={card.card_id} className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
          {CARD_TYPE_LABELS[card.card_type]}
        </span>
        <CardSideToggle
          side={side}
          onSelect={setSide}
          ariaLabel={`Card side for ${card.card_id}`}
          frontLabel="Front"
          backLabel="Back"
          size="sm"
        />
      </div>

      {side === "front" ? (
        <TeachingCardFrontFace card={card} />
      ) : (
        <TeachingCardBackFace
          card={card}
          unitId={unitId}
          qrOrigin={qrOrigin}
          qrUrl={qrUrl}
        />
      )}
    </div>
  );
}

/**
 * Interactive grid of double-sided Teaching Cards with unit-wide Front/Back controls.
 */
export function UnitCardDeck({
  cards,
  unitId,
}: {
  cards: TeachingCard[];
  unitId?: string;
}): React.ReactElement {
  const [defaultSide, setDefaultSide] = useState<CardFaceSide>("front");
  const [deckVersion, setDeckVersion] = useState(0);
  const [qrOrigin, setQrOrigin] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setQrOrigin(window.location.origin);
    }
  }, []);

  const flipAll = (nextSide: CardFaceSide) => {
    setDefaultSide(nextSide);
    setDeckVersion((v) => v + 1);
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-500">
          Inspect each A6 Teaching Card: text-free illustration on Front, 100%
          English prompts + QR on Back.
        </p>
        <CardSideToggle
          side={defaultSide}
          onSelect={flipAll}
          ariaLabel="Unit card face controls"
          frontLabel="All Fronts"
          backLabel="All Backs"
          size="md"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <article
            key={`${card.card_id}-${deckVersion}`}
            data-card-id={card.card_id}
            data-card-type={card.card_type}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 shadow-xs"
          >
            <TeachingCardView
              card={card}
              unitId={unitId}
              qrOrigin={qrOrigin}
              initialSide={defaultSide}
            />

            <div className="mt-3 border-t border-slate-200/70 pt-2.5">
              <div className="mb-1.5 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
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
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700"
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
        ))}
      </div>
    </div>
  );
}
