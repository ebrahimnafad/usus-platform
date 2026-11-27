import React from "react";
import type { EnglishUnit, TeachingCard } from "@/domain/english-types";
import {
  TeachingCardBackFace,
  TeachingCardFrontFace,
} from "@/components/english/TeachingCardFaces";
import type { CardFaceSide } from "@/components/english/TeachingCardFaces";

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
}

/**
 * Printable 4-up A6 duplex deck for a Spoken English unit (ADR-0021).
 * Renders 4 A6 cards (105mm × 148mm) per A4 portrait sheet (210mm × 296mm)
 * with mirrored back-page column ordering and live Teacher Sheet QR anchors.
 */
export function PrintableEnglishCardDeck({
  unit,
  qrOrigin,
}: PrintableEnglishCardDeckProps): React.ReactElement {
  const pages = buildDuplexA6Pages(unit.cards);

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
          margin: 0;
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
                  <TeachingCardFrontFace card={card} />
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
