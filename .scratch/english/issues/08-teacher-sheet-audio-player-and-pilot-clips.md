# 08: Teacher Sheet American English Audio Player & Pilot Dialogue Clips

**What to build:** Add an interactive audio player per card on the `Teacher Sheet` wired to `audio_ref`, capable of playing the full **Main Dialogue** in natural American English (with natural speed and clear/slow replay controls) so teachers can model linking and intonation accurately before class. Generate and wire pilot audio clips for `L1-U1` (`public/audio/english/L1-U1-*.mp3` or `.wav`/`.opus`).

**Blocked by:** 03: A4 Teacher Sheet Route with Card Anchors & Print/PDF

**Status:** done — commit `67c5473`

- [x] Each card section on `Teacher Sheet` includes a clean audio player (hidden in A4 print CSS) wired to `audio_ref`
- [x] Audio clips cover the card's full `Main Dialogue` (not just isolated words) in natural American English
- [x] Pilot audio assets for `L1-U1` play reliably in the browser from the anchored `Teacher Sheet` route
