"""Generate natural American English MP3 dialogue clips for English units.

Reads unit JSON files (via --all, --unit <UNIT_ID>, or a JSON path) and writes
one MP3 per card to public/audio/english/<card_id>.mp3 using Microsoft Edge
Neural TTS (en-US-AvaNeural / en-US-AndrewNeural).
"""

import argparse
import asyncio
import json
import re
from pathlib import Path
from typing import Iterable

import edge_tts

VOICE_PRIMARY = "en-US-AvaNeural"
VOICE_PARTNER = "en-US-AndrewNeural"
DEFAULT_RATE = "-5%"

REPO_ROOT = Path(__file__).resolve().parent.parent
CURRICULUM_DIR = REPO_ROOT / "src" / "curriculum"
UNIT_MAP_PATH = CURRICULUM_DIR / "english-unit-map.json"
DEFAULT_UNIT_JSON = CURRICULUM_DIR / "english-pilot-unit-1.json"
DEFAULT_OUT_DIR = REPO_ROOT / "public" / "audio" / "english"

SPEAKER_TURN_RE = re.compile(r"\b([AB]):\s*")
REPEATED_CHAR_RE = re.compile(r"([a-zA-Z])\1{2,}")

# MPEG-2 Layer III, 48 kbps, 24000 Hz, Mono, no CRC (144 bytes = 24 ms/frame)
SILENT_MP3_FRAME = b"\xff\xf3\x64\xc4" + (b"\x00" * 140)
TURN_PAUSE_FRAMES = 16  # 16 * 24 ms = 384 ms pause between A:/B: turns
MIN_VALID_MP3_BYTES = 1000


def normalize_spoken_text(text: str) -> str:
    """Normalize punctuation and expressive spelling for natural TTS delivery."""
    cleaned = (
        text.replace("...", ", ")
        .replace("—", ", ")
        .replace("–", ", ")
        .replace("→", ", ")
    )
    cleaned = REPEATED_CHAR_RE.sub(r"\1", cleaned)
    return " ".join(cleaned.split()).strip()


def strip_leading_id3(mp3_bytes: bytes) -> bytes:
    """Strip an ID3v2 header if present at the start of an MP3 buffer."""
    if len(mp3_bytes) >= 10 and mp3_bytes[:3] == b"ID3":
        size_bytes = mp3_bytes[6:10]
        tag_size = (
            ((size_bytes[0] & 0x7F) << 21)
            | ((size_bytes[1] & 0x7F) << 14)
            | ((size_bytes[2] & 0x7F) << 7)
            | (size_bytes[3] & 0x7F)
        )
        return mp3_bytes[10 + tag_size :]
    return mp3_bytes


async def synthesize_text(
    text: str,
    voice: str,
    rate: str = DEFAULT_RATE,
    retries: int = 3,
) -> bytes:
    """Synthesize a single utterance to MP3 bytes with retry on transient errors."""
    last_error: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(text, voice, rate=rate)
            chunks: list[bytes] = []
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    chunks.append(chunk["data"])
            audio_bytes = b"".join(chunks)
            if len(audio_bytes) < MIN_VALID_MP3_BYTES:
                raise RuntimeError(
                    f"Synthesized audio too small ({len(audio_bytes)} bytes) for: {text!r}"
                )
            return audio_bytes
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            if attempt < retries:
                await asyncio.sleep(0.75 * attempt)
    assert last_error is not None
    raise last_error


async def synthesize_dialogue(dialogue: str) -> bytes:
    """Synthesize a card's Main Dialogue, splitting A:/B: turns with turn pauses."""
    if not SPEAKER_TURN_RE.search(dialogue):
        return await synthesize_text(normalize_spoken_text(dialogue), VOICE_PRIMARY)

    parts = SPEAKER_TURN_RE.split(dialogue)
    turns: list[tuple[str, str]] = []
    for idx in range(1, len(parts), 2):
        speaker = parts[idx]
        line = parts[idx + 1].strip() if idx + 1 < len(parts) else ""
        if line:
            turns.append((speaker, normalize_spoken_text(line)))

    pause_bytes = SILENT_MP3_FRAME * TURN_PAUSE_FRAMES
    audio_segments: list[bytes] = []
    for idx, (speaker, line) in enumerate(turns):
        voice = VOICE_PARTNER if speaker == "B" else VOICE_PRIMARY
        segment = await synthesize_text(line, voice)
        if idx > 0:
            segment = strip_leading_id3(segment)
            audio_segments.append(pause_bytes)
        audio_segments.append(segment)
    return b"".join(audio_segments)


def discover_unit_files() -> dict[str, Path]:
    """Map unit_id (e.g. 'L1-U1') to its curriculum JSON file path."""
    mapping: dict[str, Path] = {}
    for path in sorted(CURRICULUM_DIR.glob("english-*.json")):
        if path.name in {"english-taxonomy.json", "english-unit-map.json"}:
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        unit_id = data.get("unit_id")
        if isinstance(unit_id, str) and "cards" in data:
            mapping[unit_id] = path
    return mapping


def get_authored_unit_ids() -> list[str]:
    """Return all authored unit IDs in curriculum order from english-unit-map.json."""
    unit_map = json.loads(UNIT_MAP_PATH.read_text(encoding="utf-8"))
    return [
        entry["unit_id"]
        for entry in unit_map["units"]
        if entry.get("status") == "authored"
    ]


def resolve_target_paths(args: argparse.Namespace) -> list[Path]:
    """Resolve the list of unit JSON files to process from CLI flags."""
    unit_files = discover_unit_files()
    if args.all:
        authored_ids = get_authored_unit_ids()
        missing = [uid for uid in authored_ids if uid not in unit_files]
        if missing:
            raise FileNotFoundError(f"Missing unit JSON files for: {', '.join(missing)}")
        return [unit_files[uid] for uid in authored_ids]

    if args.unit:
        paths: list[Path] = []
        for uid in args.unit:
            normalized = uid.strip().upper()
            if normalized not in unit_files:
                raise FileNotFoundError(f"Unknown unit_id: {uid}")
            paths.append(unit_files[normalized])
        return paths

    if args.unit_path:
        return [Path(args.unit_path)]

    return [DEFAULT_UNIT_JSON]


async def process_units(
    unit_paths: Iterable[Path],
    out_dir: Path,
    *,
    force: bool,
    dry_run: bool,
) -> tuple[int, int]:
    """Generate MP3s for the given unit JSON files. Returns (generated, skipped)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    generated = 0
    skipped = 0

    for unit_path in unit_paths:
        unit = json.loads(unit_path.read_text(encoding="utf-8"))
        for card in unit["cards"]:
            card_id = card["card_id"]
            dialogue = card["back"]["main_dialogue"]
            out_file = out_dir / f"{card_id}.mp3"

            if (
                not force
                and out_file.exists()
                and out_file.stat().st_size >= MIN_VALID_MP3_BYTES
            ):
                skipped += 1
                if dry_run:
                    print(f"[SKIP] {out_file.relative_to(REPO_ROOT)}")
                continue

            if dry_run:
                print(f"[DRY-RUN] {out_file.relative_to(REPO_ROOT)} <- {dialogue}")
                generated += 1
                continue

            mp3_bytes = await synthesize_dialogue(dialogue)
            out_file.write_bytes(mp3_bytes)
            generated += 1
            print(
                f"Generated {out_file.relative_to(REPO_ROOT)} "
                f"({len(mp3_bytes)} bytes) <- {dialogue}"
            )

    return generated, skipped


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate American English MP3 Audio Models for English units."
    )
    parser.add_argument(
        "unit_path",
        nargs="?",
        help="Optional path to a single unit JSON file (default: L1-U1 pilot).",
    )
    parser.add_argument(
        "--unit",
        action="append",
        help="Unit ID to generate (e.g. --unit L1-U2). Can be repeated.",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Generate for all authored units in english-unit-map.json.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing valid MP3 files.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print planned actions without calling TTS or writing files.",
    )
    return parser.parse_args()


async def main() -> None:
    args = parse_args()
    unit_paths = resolve_target_paths(args)
    generated, skipped = await process_units(
        unit_paths,
        DEFAULT_OUT_DIR,
        force=args.force,
        dry_run=args.dry_run,
    )
    print(f"Done. generated={generated}, skipped={skipped}")


if __name__ == "__main__":
    asyncio.run(main())
