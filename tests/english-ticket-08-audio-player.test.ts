import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PILOT_UNIT_1 } from "@/curriculum/english-catalog";
import {
  getEnglishAudioFilePath,
  resolveEnglishAudioUrl,
} from "@/lib/english-audio";
import { EnglishTeacherAudioPlayer } from "@/components/english/EnglishTeacherAudioPlayer";
import EnglishTeacherSheetPage from "@/app/english/unit/[unitId]/teacher-sheet/page";

function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

describe("English Ticket 08 — Teacher Sheet Audio Player & Pilot Dialogue Clips", () => {
  describe("Seam 1: Audio URL Resolution & L1-U1 Pilot Assets", () => {
    it("resolves audio_ref values to /audio/english/* URLs and verifies all 12 L1-U1 MP3 clips exist on disk", () => {
      expect(resolveEnglishAudioUrl("audio/L1-U1-01.mp3")).toBe(
        "/audio/english/L1-U1-01.mp3"
      );
      expect(resolveEnglishAudioUrl("audio/english/L1-U1-02.mp3")).toBe(
        "/audio/english/L1-U1-02.mp3"
      );
      expect(resolveEnglishAudioUrl("/audio/english/L1-U1-03.mp3")).toBe(
        "/audio/english/L1-U1-03.mp3"
      );

      for (const card of PILOT_UNIT_1.cards) {
        const resolvedUrl = resolveEnglishAudioUrl(
          card.teacher_sheet.audio_ref
        );
        expect(resolvedUrl).toBe(`/audio/english/${card.card_id}.mp3`);

        const diskPath = getEnglishAudioFilePath(card.teacher_sheet.audio_ref);
        expect(
          fs.existsSync(diskPath),
          `Missing pilot audio file at ${path.relative(process.cwd(), diskPath)}`
        ).toBe(true);
        expect(fs.statSync(diskPath).size).toBeGreaterThan(1000);
      }
    });
  });

  describe("Seam 2: Teacher Sheet Audio Player UI & Print Hiding", () => {
    it("renders EnglishTeacherAudioPlayer with no-print, audio src, main_dialogue, and 1x / 0.75x speed controls", () => {
      const card = PILOT_UNIT_1.cards[0];
      const audioSrc = resolveEnglishAudioUrl(card.teacher_sheet.audio_ref);
      const html = decodeHtmlEntities(
        renderToStaticMarkup(
          React.createElement(EnglishTeacherAudioPlayer, {
            cardId: card.card_id,
            audioRef: card.teacher_sheet.audio_ref,
            audioSrc,
            mainDialogue: card.back.main_dialogue,
          })
        )
      );

      expect(html).toContain("no-print");
      expect(html).toContain(`data-teacher-audio-player="${card.card_id}"`);
      expect(html).toContain(`src="${audioSrc}"`);
      expect(html).toContain(card.back.main_dialogue);
      expect(html).toContain('data-audio-speed="1"');
      expect(html).toContain('data-audio-speed="0.75"');
    });

    it("wires an interactive audio player per card on the /english/unit/L1-U1/teacher-sheet route", async () => {
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));

      for (const card of PILOT_UNIT_1.cards) {
        expect(routeHtml).toContain(
          `data-teacher-audio-player="${card.card_id}"`
        );
        expect(routeHtml).toContain(`src="/audio/english/${card.card_id}.mp3"`);
        expect(routeHtml).toContain(card.back.main_dialogue);
      }
    });

    it("highlights and marks ?play=<card_id> for deep-link playback on the Teacher Sheet route", async () => {
      const targetCardId = "L1-U1-03";
      const pageEl = await EnglishTeacherSheetPage({
        params: Promise.resolve({ unitId: "L1-U1" }),
        searchParams: Promise.resolve({ play: targetCardId }),
      });
      const routeHtml = decodeHtmlEntities(renderToStaticMarkup(pageEl));

      expect(routeHtml).toContain(
        `data-teacher-audio-player="${targetCardId}"`
      );
      expect(routeHtml).toContain('data-audio-autoplay="true"');
      expect(routeHtml).toContain('data-audio-highlighted="true"');

      // Only the targeted card should be marked for autoplay/highlight
      const autoplayMatches =
        routeHtml.match(/data-audio-autoplay="true"/g) ?? [];
      expect(autoplayMatches).toHaveLength(1);
    });
  });
});
