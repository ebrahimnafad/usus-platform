import React from "react";
import type { EnglishUnit, TeachingCard } from "@/domain/english-types";
import {
  TeachingCardBackFace,
  TeachingCardFrontFace,
} from "@/components/english/TeachingCardFaces";
import type { CardFaceSide } from "@/components/english/TeachingCardFaces";
import { getAvailableEnglishCardArtMap } from "@/lib/english-card-art";
import {
  PRINT_PAGE_PROFILES,
  formatPageMarginCss,
} from "@/lib/print-page-profiles";

export interface DuplexA6Page {
  sheetNumber: number;
  side: CardFaceSide;
  slots: [
    TeachingCard | null,
    TeachingCard | null,
    TeachingCard | null,
    TeachingCard | null,
  ];
}

/**
 * Partition a unit's Teaching Cards into 4-up A4 duplex pages.
 * Each 4-card sheet emits a Front page `[c0, c1, c2, c3]` followed by a
 * column-mirrored Back page `[c1, c0, c3, c2]` so fronts and backs align
 * when printed double-sided (long-edge flip).
 */
export function buildDuplexA6Pages(
  cards: readonly TeachingCard[]
): DuplexA6Page[] {
  const pages: DuplexA6Page[] = [];

  for (let i = 0; i < cards.length; i += 4) {
    const sheetNumber = Math.floor(i / 4) + 1;
    const c0 = cards[i] ?? null;
    const c1 = cards[i + 1] ?? null;
    const c2 = cards[i + 2] ?? null;
    const c3 = cards[i + 3] ?? null;

    pages.push({
      sheetNumber,
      side: "front",
      slots: [c0, c1, c2, c3],
    });
    pages.push({
      sheetNumber,
      side: "back",
      slots: [c1, c0, c3, c2],
    });
  }

  return pages;
}

export interface PrintableEnglishCardDeckProps {
  unit: EnglishUnit;
  qrOrigin?: string;
  cardArtMap?: Record<string, string>;
}

/**
 * Printable 4-up A6 duplex deck for a Spoken English unit (ADR-0021).
 * Renders 4 A6 cards (105mm × 148mm) per A4 portrait sheet (210mm × 296mm)
 * with mirrored back-page column ordering and live Teacher Sheet QR anchors.
 */
export function PrintableEnglishCardDeck({
  unit,
  qrOrigin,
  cardArtMap,
}: PrintableEnglishCardDeckProps): React.ReactElement {
  const pages = buildDuplexA6Pages(unit.cards);
  const resolvedArtMap =
    cardArtMap ?? getAvailableEnglishCardArtMap(unit.cards);

  return (
    <div
      dir="ltr"
      lang="en"
      data-english-card-deck={unit.unit_id}
      className="english-a6-duplex-deck bg-white text-slate-900"
    >
      <style>{`
        @page english-a6-duplex {
          size: A4 portrait;
          margin: ${formatPageMarginCss(PRINT_PAGE_PROFILES["english-a6-grid"].marginsMm)};
        }
        .english-a6-duplex-sheet {
          page: english-a6-duplex;
          width: 210mm;
          height: 296mm;
          box-sizing: border-box;
          display: grid;
          grid-template-columns: repeat(2, 105mm);
          grid-template-rows: repeat(2, 148mm);
          margin: 0 auto;
          background: #ffffff;
        }
        .english-a6-cell {
          width: 105mm;
          height: 148mm;
          box-sizing: border-box;
          padding: 4mm;
          border: 0.25mm dashed #cbd5e1;
          overflow: hidden;
        }
        .english-a6-cell > [data-card-face] {
          height: 100%;
          width: 100%;
          aspect-ratio: auto;
        }
      `}</style>

      {pages.map((page) => (
        <section
          key={`${page.sheetNumber}-${page.side}`}
          data-duplex-sheet={page.sheetNumber}
          data-duplex-side={page.side}
          aria-label={`Sheet ${page.sheetNumber} ${page.side}`}
          className="print-unit-sheet english-a6-duplex-sheet"
        >
          {page.slots.map((card, slotIndex) => (
            <div
              key={`${page.sheetNumber}-${page.side}-slot-${slotIndex}`}
              data-duplex-slot={slotIndex}
              data-card-id={card?.card_id ?? undefined}
              className="english-a6-cell"
              style={{ width: "105mm", height: "148mm" }}
            >
              {card ? (
                page.side === "front" ? (
                  <TeachingCardFrontFace
                    card={card}
                    imageSrc={resolvedArtMap[card.card_id]}
                  />
                ) : (
                  <TeachingCardBackFace
                    card={card}
                    unitId={unit.unit_id}
                    qrOrigin={qrOrigin}
                  />
                )
              ) : null}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export interface FoldAndCutA6Page {
  sheetNumber: number;
  rows: [TeachingCard | null, TeachingCard | null];
}

/**
 * Partition a unit's Teaching Cards into 2-up A4 single-sided fold-and-cut pages.
 * Each row pairs one card's Front (left 105mm) and Back (right 105mm) so
 * cutting horizontally and folding along the center spine aligns both faces.
 */
export function buildFoldAndCutA6Pages(
  cards: readonly TeachingCard[]
): FoldAndCutA6Page[] {
  const pages: FoldAndCutA6Page[] = [];

  for (let i = 0; i < cards.length; i += 2) {
    const sheetNumber = Math.floor(i / 2) + 1;
    pages.push({
      sheetNumber,
      rows: [cards[i] ?? null, cards[i + 1] ?? null],
    });
  }

  return pages;
}

/**
 * Printable 2-up A6 single-sided fold-and-cut deck for a Spoken English unit (ADR-0022).
 * Renders 2 A6 cards per A4 portrait sheet (210mm × 296mm): Front on the left,
 * Back on the right, with 4.5mm safe gutters, center fold (⋮) and cut (✂) guides.
 */
export function PrintableEnglishFoldDeck({
  unit,
  qrOrigin,
  cardArtMap,
}: PrintableEnglishCardDeckProps): React.ReactElement {
  const pages = buildFoldAndCutA6Pages(unit.cards);
  const resolvedArtMap =
    cardArtMap ?? getAvailableEnglishCardArtMap(unit.cards);

  return (
    <div
      dir="ltr"
      lang="en"
      data-english-fold-deck={unit.unit_id}
      className="english-a6-fold-deck bg-white text-slate-900"
    >
      <style>{`
        @page english-a6-fold {
          size: A4 portrait;
          margin: ${formatPageMarginCss(PRINT_PAGE_PROFILES["english-a6-grid"].marginsMm)};
        }
        .english-a6-fold-sheet {
          page: english-a6-fold;
          position: relative;
          width: 210mm;
          height: 296mm;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          margin: 0 auto;
          background: #ffffff;
        }
        .english-a6-fold-row {
          position: relative;
          width: 210mm;
          height: 148mm;
          box-sizing: border-box;
          display: grid;
          grid-template-columns: 105mm 105mm;
        }
        .english-a6-fold-cell {
          width: 105mm;
          height: 148mm;
          box-sizing: border-box;
          padding: 4.5mm;
          overflow: hidden;
        }
        .english-a6-fold-cell > [data-card-face] {
          height: 100%;
          width: 100%;
          aspect-ratio: auto;
        }
        .english-a6-fold-spine {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 105mm;
          width: 0;
          border-left: 0.3mm dashed #94a3b8;
          pointer-events: none;
        }
        .english-a6-cut-line {
          position: absolute;
          left: 0;
          right: 0;
          top: 148mm;
          height: 0;
          border-top: 0.3mm dashed #94a3b8;
          pointer-events: none;
        }
      `}</style>

      {pages.map((page) => (
        <section
          key={page.sheetNumber}
          data-fold-sheet={page.sheetNumber}
          aria-label={`Fold Sheet ${page.sheetNumber}`}
          className="print-unit-sheet english-a6-fold-sheet"
        >
          <div
            data-fold-guide="true"
            aria-hidden="true"
            className="english-a6-fold-spine"
          >
            <span className="absolute top-1.5 -left-2 rounded bg-white px-0.5 text-[9px] font-bold text-slate-400">
              &#8942;
            </span>
          </div>
          <div
            data-cut-guide="true"
            aria-hidden="true"
            className="english-a6-cut-line"
          >
            <span className="absolute -top-2.5 left-2 rounded bg-white px-0.5 text-[10px] text-slate-400">
              &#9986;
            </span>
          </div>

          {page.rows.map((card, rowIndex) => (
            <div
              key={`${page.sheetNumber}-row-${rowIndex}`}
              data-fold-row={rowIndex}
              data-card-id={card?.card_id ?? undefined}
              className="english-a6-fold-row"
            >
              <div
                data-fold-face="front"
                className="english-a6-fold-cell"
                style={{ width: "105mm", height: "148mm" }}
              >
                {card ? (
                  <TeachingCardFrontFace
                    card={card}
                    imageSrc={resolvedArtMap[card.card_id]}
                  />
                ) : null}
              </div>
              <div
                data-fold-face="back"
                className="english-a6-fold-cell"
                style={{ width: "105mm", height: "148mm" }}
              >
                {card ? (
                  <TeachingCardBackFace
                    card={card}
                    unitId={unit.unit_id}
                    qrOrigin={qrOrigin}
                  />
                ) : null}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
