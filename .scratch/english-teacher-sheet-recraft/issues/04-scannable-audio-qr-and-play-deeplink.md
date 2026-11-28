# 04: Scannable Audio QR Badges & ?play= Deep-Link Playback

**What to build:** Pass `qrOrigin` into the **Teacher Sheet** (`دليل المعلمة`) rendering pipeline, replace raw `audio/*.mp3` text on paper with real scannable QR SVGs (`?play=<card_id>#<card_id>`) per card, keep the interactive audio player on screen, and auto-scroll/trigger playback when a Teacher Sheet URL is opened with `?play=<card_id>`.

**Blocked by:** 01 (RTL Warm-Paper Teacher Sheet Shell, Bidi Isolation & Dynamic Pagination)

**Status:** done

- [x] Both the Teacher Sheet page route and `/api/english-print-html` pass `qrOrigin` into the Teacher Sheet component.
- [x] Printed Teacher Sheets render real scannable QR SVG codes (via the existing QR generator, ~`48×48` px with quiet zone) for each card pointing to `/english/unit/<unitId>/teacher-sheet?play=<card_id>#<card_id>`.
- [x] Raw `audio/*.mp3` file paths are no longer rendered in the Teacher Sheet UI or print output (while `audio_ref` remains in the data model for the audio player), and the interactive `renderCardAudio` player remains active on screen.
- [x] Opening `/english/unit/<unitId>/teacher-sheet?play=<card_id>` scrolls to and triggers/highlights playback for `<card_id>`.
- [x] Existing Teacher Sheet tests (including updating the legacy raw `audio_ref` string assertion) verify scannable QR SVG output, absence of raw `.mp3` text, and `?play=` handling.
