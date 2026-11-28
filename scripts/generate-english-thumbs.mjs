// Generate Teacher Sheet thumbnails for the Spoken English cards:
// resizes public/images/english/<card_id>.webp to 120x160 (3:4) WebP files in
// public/images/english/thumbs/, per public/images/english/README.md.
//
// Usage: node scripts/generate-english-thumbs.mjs [source-dir] [out-dir]

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SRC_DIR = path.join(ROOT, "public", "images", "english");
const DEFAULT_OUT_DIR = path.join(DEFAULT_SRC_DIR, "thumbs");
const THUMB_WIDTH = 120;
const THUMB_HEIGHT = 160;
const THUMB_QUALITY = 80;

const srcDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : DEFAULT_SRC_DIR;
const outDir = process.argv[3]
  ? path.resolve(process.argv[3])
  : DEFAULT_OUT_DIR;

fs.mkdirSync(outDir, { recursive: true });

const cardFiles = fs
  .readdirSync(srcDir)
  .filter((file) => path.extname(file).toLowerCase() === ".webp")
  .sort();

for (const file of cardFiles) {
  const cardId = path.basename(file, path.extname(file));
  const dest = path.join(outDir, `${cardId}.webp`);
  const info = await sharp(path.join(srcDir, file))
    .resize(THUMB_WIDTH, THUMB_HEIGHT, { fit: "cover", position: "centre" })
    .webp({ quality: THUMB_QUALITY, effort: 6 })
    .toFile(dest);
  const kb = (info.size / 1024).toFixed(1);
  console.log(
    `Generated ${path.relative(ROOT, dest)} (${info.width}x${info.height}, ${kb} KB)`
  );
}
