"use client";

import React, { useEffect, useState } from "react";
import {
  CARD_TYPE_LABELS,
  LIBRARY_LABELS,
  getTaxonomyItem,
} from "@/curriculum/english-catalog";
import type { TeachingCard } from "@/domain/english-types";
// Pure, server-safe face components live in TeachingCardFaces so API routes
// can render them via renderToStaticMarkup without crossing the client boundary.
export {
  TeachingCardFrontFace,
  TeachingCardBackFace,
} from "@/components/english/TeachingCardFaces";
import {
  TeachingCardFrontFace,
  TeachingCardBackFace,
} from "@/components/english/TeachingCardFaces";
import type { CardFaceSide } from "@/components/english/TeachingCardFaces";

export type { CardFaceSide } from "@/components/english/TeachingCardFaces";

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
  imageSrc,
}: {
  card: TeachingCard;
  unitId?: string;
  qrOrigin?: string;
  initialSide?: CardFaceSide;
  qrUrl?: string;
  imageSrc?: string;
}): React.ReactElement {
  const [side, setSide] = useState<CardFaceSide>(initialSide);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopyPrompt = async () => {
    const prompt = card.front.image_prompt;
    if (!prompt) return;
    try {
      await navigator.clipboard?.writeText(prompt);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable in restricted/non-HTTPS contexts.
    }
  };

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
        <TeachingCardFrontFace card={card} imageSrc={imageSrc} />
      ) : (
        <TeachingCardBackFace
          card={card}
          unitId={unitId}
          qrOrigin={qrOrigin}
          qrUrl={qrUrl}
        />
      )}

      {card.front.image_prompt ? (
        <div
          data-image-prompt-panel={card.card_id}
          className="rounded-xl border border-slate-200/80 bg-white/90 p-2.5 text-left"
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-wide text-slate-500 uppercase">
              3:4 Image Prompt
            </span>
            <button
              type="button"
              onClick={handleCopyPrompt}
              aria-label={`Copy image prompt for ${card.card_id}`}
              className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900 transition hover:bg-amber-100"
            >
              {copied ? "Copied!" : "Copy Prompt"}
            </button>
          </div>
          <p
            data-image-prompt={card.front.image_prompt}
            className="line-clamp-2 text-[11px] leading-snug text-slate-600"
          >
            {card.front.image_prompt}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Interactive grid of double-sided Teaching Cards with unit-wide Front/Back controls.
 */
export function UnitCardDeck({
  cards,
  unitId,
  cardArtMap,
}: {
  cards: TeachingCard[];
  unitId?: string;
  cardArtMap?: Record<string, string>;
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
              imageSrc={cardArtMap?.[card.card_id]}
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
