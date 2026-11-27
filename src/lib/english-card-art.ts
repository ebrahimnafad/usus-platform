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
 * Builds a serializable map of `card_id -> /images/english/<card_id>.webp`
 * for every card in a list that has a raster WebP asset on disk.
 */
export function getAvailableEnglishCardArtMap(
  cards: readonly { card_id: string }[],
  publicDir: string = DEFAULT_PUBLIC_DIR
): Record<string, string> {
  const artMap: Record<string, string> = {};
  for (const card of cards) {
    const webpPath = getEnglishCardWebpPath(card.card_id, publicDir);
    if (webpPath) {
      artMap[card.card_id] = webpPath;
    }
  }
  return artMap;
}
