import path from "node:path";

const DEFAULT_PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Normalizes a card's `audio_ref` (e.g. `"audio/L1-U1-01.mp3"` or
 * `"audio/english/L1-U1-01.mp3"`) into a public URL under `/audio/english/`.
 */
export function resolveEnglishAudioUrl(audioRef: string): string {
  const trimmed = audioRef.trim().replace(/^\/+/, "");
  if (trimmed.startsWith("audio/english/")) {
    return `/${trimmed}`;
  }
  if (trimmed.startsWith("audio/")) {
    return `/audio/english/${trimmed.slice("audio/".length)}`;
  }
  return `/audio/english/${trimmed}`;
}

/**
 * Resolves the absolute on-disk path inside `public/audio/english/` for a
 * given `audio_ref`.
 */
export function getEnglishAudioFilePath(audioRef: string): string {
  const publicUrl = resolveEnglishAudioUrl(audioRef);
  const relativeSegments = publicUrl.replace(/^\/+/, "").split("/");
  return path.join(DEFAULT_PUBLIC_DIR, ...relativeSegments);
}
