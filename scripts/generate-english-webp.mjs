// Convert source JPG illustrations in public/images/english/ to WebP
// (~900x1200, quality 84) and generate 120x160 WebP thumbnails in
// public/images/english/thumbs/ via sharp.
//
// Usage: node scripts/generate-english-webp.mjs [source-dir] [thumbs-dir]

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SRC_DIR = path.join(ROOT, "public", "images", "english");
const DEFAULT_THUMBS_DIR = path.join(DEFAULT_SRC_DIR, "thumbs");
const CARD_QUALITY = 84;
const THUMB_WIDTH = 120;
const THUMB_HEIGHT = 160;
const THUMB_QUALITY = 80;

const srcDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : DEFAULT_SRC_DIR;
const thumbsDir = process.argv[3]
  ? path.resolve(process.argv[3])
  : DEFAULT_THUMBS_DIR;

fs.mkdirSync(thumbsDir, { recursive: true });

const jpgFiles = fs
  .readdirSync(srcDir)
  .filter((file) => {
    const ext = path.extname(file).toLowerCase();
    return ext === ".jpg" || ext === ".jpeg";
  })
  .sort();

if (jpgFiles.length === 0) {
  console.log(`No .jpg/.jpeg files found in ${path.relative(ROOT, srcDir)}`);
  process.exit(0);
}

for (const file of jpgFiles) {
  const cardId = path.basename(file, path.extname(file));
  const srcPath = path.join(srcDir, file);
  const webpDest = path.join(srcDir, `${cardId}.webp`);
  const thumbDest = path.join(thumbsDir, `${cardId}.webp`);

  const cardInfo = await sharp(srcPath)
    .webp({ quality: CARD_QUALITY, effort: 6 })
    .toFile(webpDest);

  const thumbInfo = await sharp(webpDest)
    .resize(THUMB_WIDTH, THUMB_HEIGHT, { fit: "cover", position: "centre" })
    .webp({ quality: THUMB_QUALITY, effort: 6 })
    .toFile(thumbDest);

  console.log(
    `Converted ${file} -> ${cardId}.webp (${cardInfo.width}x${cardInfo.height}, ${(cardInfo.size / 1024).toFixed(1)} KB) + thumbs/${cardId}.webp (${thumbInfo.width}x${thumbInfo.height}, ${(thumbInfo.size / 1024).toFixed(1)} KB)`
  );
}
