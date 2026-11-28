import fs from "node:fs";
import path from "node:path";

const DEFAULT_PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Resolves the public URL path `/images/english/<card_id>.webp` when the
 * corresponding WebP asset exists on disk, or `null` to trigger SVG fallback.
 */
export function getEnglishCardWebpPath(
  cardId: string,
  publicDir: string = DEFAULT_PUBLIC_DIR
): string | null {
  const filePath = path.join(publicDir, "images", "english", `${cardId}.webp`);
  return fs.existsSync(filePath) ? `/images/english/${cardId}.webp` : null;
}

/**
 * Resolves a 3:4 card thumbnail URL using the fallback chain:
 * `/images/english/thumbs/<card_id>.webp` → `/images/english/<card_id>.webp` → `null` (inline SVG).
 */
export function getEnglishCardThumbPath(
  cardId: string,
  publicDir: string = DEFAULT_PUBLIC_DIR
): string | null {
  const thumbFile = path.join(
    publicDir,
    "images",
    "english",
    "thumbs",
    `${cardId}.webp`
  );
  if (fs.existsSync(thumbFile)) {
    return `/images/english/thumbs/${cardId}.webp`;
  }
  return getEnglishCardWebpPath(cardId, publicDir);
}

function buildCardAssetMap(
  cards: readonly { card_id: string }[],
  resolver: (cardId: string, publicDir: string) => string | null,
  publicDir: string
): Record<string, string> {
  const artMap: Record<string, string> = {};
  for (const card of cards) {
    const resolved = resolver(card.card_id, publicDir);
    if (resolved) {
      artMap[card.card_id] = resolved;
    }
  }
  return artMap;
}

/**
 * Builds a serializable map of `card_id -> /images/english/<card_id>.webp`
 * for every card in a list that has a raster WebP asset on disk.
 */
export function getAvailableEnglishCardArtMap(
  cards: readonly { card_id: string }[],
  publicDir: string = DEFAULT_PUBLIC_DIR
): Record<string, string> {
  return buildCardAssetMap(cards, getEnglishCardWebpPath, publicDir);
}

/**
 * Builds a serializable map of `card_id -> thumbnail URL` for Teacher Sheet
 * cards using `getEnglishCardThumbPath` (thumb WebP → full WebP → omitted for SVG fallback).
 */
export function getAvailableEnglishCardThumbMap(
  cards: readonly { card_id: string }[],
  publicDir: string = DEFAULT_PUBLIC_DIR
): Record<string, string> {
  return buildCardAssetMap(cards, getEnglishCardThumbPath, publicDir);
}
