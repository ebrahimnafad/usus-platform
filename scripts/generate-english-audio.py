"""Generate natural American English MP3 dialogue clips for English units.

Reads unit JSON (default: src/curriculum/english-pilot-unit-1.json) and writes
one MP3 per card to public/audio/english/<card_id>.mp3 using Microsoft Edge
Neural TTS (en-US-AvaNeural / en-US-AndrewNeural).
"""

import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

VOICE_PRIMARY = "en-US-AvaNeural"
VOICE_PARTNER = "en-US-AndrewNeural"

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_UNIT_JSON = REPO_ROOT / "src" / "curriculum" / "english-pilot-unit-1.json"
DEFAULT_OUT_DIR = REPO_ROOT / "public" / "audio" / "english"

SPEAKER_TURN_RE = re.compile(r"\b([AB]):\s*")


async def synthesize_text(text: str, voice: str) -> bytes:
    """Synthesize a single utterance to MP3 bytes."""
    communicate = edge_tts.Communicate(text, voice, rate="-5%")
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            chunks.append(chunk["data"])
    return b"".join(chunks)


async def synthesize_dialogue(dialogue: str) -> bytes:
    """Synthesize a card's Main Dialogue, splitting A:/B: turns if present."""
    if not SPEAKER_TURN_RE.search(dialogue):
        cleaned = dialogue.replace("...", ",")
        return await synthesize_text(cleaned, VOICE_PRIMARY)

    parts = SPEAKER_TURN_RE.split(dialogue)
    # parts looks like: ['', 'A', 'Look, a ball! My turn! ', 'B', 'Your turn! ', 'A', 'Thank you!']
    turns: list[tuple[str, str]] = []
    for idx in range(1, len(parts), 2):
        speaker = parts[idx]
        line = parts[idx + 1].strip() if idx + 1 < len(parts) else ""
        if line:
            turns.append((speaker, line))

    audio_segments: list[bytes] = []
    for speaker, line in turns:
        voice = VOICE_PARTNER if speaker == "B" else VOICE_PRIMARY
        audio_segments.append(await synthesize_text(line, voice))
    return b"".join(audio_segments)


async def main() -> None:
    unit_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_UNIT_JSON
    out_dir = DEFAULT_OUT_DIR
    out_dir.mkdir(parents=True, exist_ok=True)

    unit = json.loads(unit_path.read_text(encoding="utf-8"))
    for card in unit["cards"]:
        card_id = card["card_id"]
        dialogue = card["back"]["main_dialogue"]
        out_file = out_dir / f"{card_id}.mp3"
        mp3_bytes = await synthesize_dialogue(dialogue)
        out_file.write_bytes(mp3_bytes)
        print(f"Generated {out_file.relative_to(REPO_ROOT)} ({len(mp3_bytes)} bytes) <- {dialogue}")


if __name__ == "__main__":
    asyncio.run(main())
