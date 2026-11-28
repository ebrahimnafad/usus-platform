import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PILOT_UNIT_1,
  validateEnglishCatalog,
} from "@/curriculum/english-catalog";
import {
  TeachingCardBackFace,
  TeachingCardFrontFace,
  TeachingCardView,
} from "@/components/english/TeachingCardView";
import {
  PrintableEnglishCardDeck,
  PrintableEnglishFoldDeck,
} from "@/components/english/PrintableEnglishCardDeck";
import {
  getAvailableEnglishCardArtMap,
  getAvailableEnglishCardThumbMap,
  getEnglishCardThumbPath,
} from "@/lib/english-card-art";

describe("English Ticket 07 — Character & Style Bible, Copyable image_prompt, and 3:4 WebP Card Art", () => {
  describe("Seam 1: Catalog & image_prompt Contract", () => {
    it("provides a style-consistent, 3:4, text-free image_prompt on all 12 L1-U1 cards and passes catalog validation", () => {
      expect(PILOT_UNIT_1.cards).toHaveLength(12);

      for (const card of PILOT_UNIT_1.cards) {
        const prompt = card.front.image_prompt;
        expect(prompt, `Missing image_prompt on ${card.card_id}`).toBeTruthy();
        expect(prompt).toMatch(/3:4/);
        expect(prompt?.toLowerCase()).toContain("no text");
        expect(prompt?.toLowerCase()).toContain("cream");
      }

      const validation = validateEnglishCatalog();
      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
    });
  });

  describe("Seam 2: TeachingCardView Copy Prompt UI", () => {
    it("displays image_prompt and Copy Prompt button in TeachingCardView while keeping them off physical printed card faces", () => {
      const card = PILOT_UNIT_1.cards[0];
      const prompt = card.front.image_prompt!;

      const viewHtml = renderToStaticMarkup(
        React.createElement(TeachingCardView, { card })
      );
      expect(viewHtml.replaceAll("&#x27;", "'")).toContain(prompt);
      expect(viewHtml).toContain("Copy Prompt");

      const frontHtml = renderToStaticMarkup(
        React.createElement(TeachingCardFrontFace, { card })
      );
      const backHtml = renderToStaticMarkup(
        React.createElement(TeachingCardBackFace, { card })
      );
      const foldHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishFoldDeck, { unit: PILOT_UNIT_1 })
      );
      const duplexHtml = renderToStaticMarkup(
        React.createElement(PrintableEnglishCardDeck, { unit: PILOT_UNIT_1 })
      );

      for (const printedHtml of [frontHtml, backHtml, foldHtml, duplexHtml]) {
        expect(printedHtml).not.toContain("Copy Prompt");
        expect(printedHtml).not.toContain("3:4 vertical portrait aspect ratio");
      }
    });
  });

  describe("Seam 3: WebP Card Art Resolution & Inline SVG Fallback", () => {
    it("resolves /images/english/<card_id>.webp when present on disk and falls back to inline SVG when absent", () => {
      const tmpPublicDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "english-art-test-")
      );
      try {
        const englishImgDir = path.join(tmpPublicDir, "images", "english");
        fs.mkdirSync(englishImgDir, { recursive: true });
        fs.writeFileSync(
          path.join(englishImgDir, "L1-U1-01.webp"),
          "fake-webp"
        );

        const artMap = getAvailableEnglishCardArtMap(
          PILOT_UNIT_1.cards,
          tmpPublicDir
        );
        expect(artMap).toEqual({
          "L1-U1-01": "/images/english/L1-U1-01.webp",
        });

        const cardWithWebp = PILOT_UNIT_1.cards[0];
        const cardWithoutWebp = PILOT_UNIT_1.cards[1];

        const webpFrontHtml = renderToStaticMarkup(
          React.createElement(TeachingCardFrontFace, {
            card: cardWithWebp,
            imageSrc: artMap[cardWithWebp.card_id],
          })
        );
        expect(webpFrontHtml).toContain('src="/images/english/L1-U1-01.webp"');
        expect(webpFrontHtml).not.toContain("<svg");

        const svgFrontHtml = renderToStaticMarkup(
          React.createElement(TeachingCardFrontFace, {
            card: cardWithoutWebp,
            imageSrc: artMap[cardWithoutWebp.card_id],
          })
        );
        expect(svgFrontHtml).toContain("<svg");
        expect(svgFrontHtml).not.toContain("<img");

        const foldHtml = renderToStaticMarkup(
          React.createElement(PrintableEnglishFoldDeck, {
            unit: PILOT_UNIT_1,
            cardArtMap: artMap,
          })
        );
        expect(foldHtml).toContain('src="/images/english/L1-U1-01.webp"');
        expect(foldHtml).toContain('data-illustration-id="L1-U1-02"');
      } finally {
        fs.rmSync(tmpPublicDir, { recursive: true, force: true });
      }
    });

    it("resolves 3:4 Teacher Sheet thumbnails via thumbs/<id>.webp -> <id>.webp -> null fallback chain", () => {
      const tmpPublicDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "english-thumb-fallback-")
      );
      try {
        const englishImgDir = path.join(tmpPublicDir, "images", "english");
        const thumbsDir = path.join(englishImgDir, "thumbs");
        fs.mkdirSync(thumbsDir, { recursive: true });

        // Card 01 has both thumb and full WebP -> prefers thumb
        fs.writeFileSync(path.join(thumbsDir, "L1-U1-01.webp"), "thumb-01");
        fs.writeFileSync(path.join(englishImgDir, "L1-U1-01.webp"), "full-01");
        // Card 02 has only full WebP -> falls back to full WebP
        fs.writeFileSync(path.join(englishImgDir, "L1-U1-02.webp"), "full-02");
        // Card 03 has neither -> returns null for SVG fallback

        expect(getEnglishCardThumbPath("L1-U1-01", tmpPublicDir)).toBe(
          "/images/english/thumbs/L1-U1-01.webp"
        );
        expect(getEnglishCardThumbPath("L1-U1-02", tmpPublicDir)).toBe(
          "/images/english/L1-U1-02.webp"
        );
        expect(getEnglishCardThumbPath("L1-U1-03", tmpPublicDir)).toBeNull();

        const thumbMap = getAvailableEnglishCardThumbMap(
          PILOT_UNIT_1.cards,
          tmpPublicDir
        );
        expect(thumbMap).toEqual({
          "L1-U1-01": "/images/english/thumbs/L1-U1-01.webp",
          "L1-U1-02": "/images/english/L1-U1-02.webp",
        });
      } finally {
        fs.rmSync(tmpPublicDir, { recursive: true, force: true });
      }
    });
  });
});
