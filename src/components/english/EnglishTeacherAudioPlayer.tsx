"use client";

import React, { useRef, useState } from "react";

export interface EnglishTeacherAudioPlayerProps {
  cardId: string;
  audioRef: string;
  audioSrc: string;
  mainDialogue: string;
}

type PlaybackSpeed = 1 | 0.75;

const SPEED_OPTIONS: ReadonlyArray<{ rate: PlaybackSpeed; label: string }> = [
  { rate: 1, label: "1× Natural" },
  { rate: 0.75, label: "0.75× Slow" },
];

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * Interactive American English Main Dialogue audio player for the Teacher Sheet.
 * Hidden during A4 printing via `.no-print`.
 */
export function EnglishTeacherAudioPlayer({
  cardId,
  audioRef,
  audioSrc,
  mainDialogue,
}: EnglishTeacherAudioPlayerProps): React.ReactElement {
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<PlaybackSpeed>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);

  const progressPct =
    duration > 0
      ? Math.min(100, Math.round((currentTime / duration) * 100))
      : 0;

  async function handleTogglePlay(): Promise<void> {
    const audio = audioElRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    audio.playbackRate = playbackRate;
    setHasError(false);
    try {
      await audio.play();
    } catch {
      setIsPlaying(false);
      setHasError(true);
    }
  }

  function handleSelectSpeed(rate: PlaybackSpeed): void {
    setPlaybackRate(rate);
    const audio = audioElRef.current;
    if (audio) {
      audio.playbackRate = rate;
    }
  }

  return (
    <div
      dir="ltr"
      lang="en"
      data-teacher-audio-player={cardId}
      data-audio-ref={audioRef}
      data-audio-src={audioSrc}
      className="no-print mb-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-amber-200/90 bg-amber-50/50 px-3 py-2"
    >
      <audio
        ref={audioElRef}
        src={audioSrc}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setHasError(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onError={() => {
          setIsPlaying(false);
          setHasError(true);
        }}
      />

      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleTogglePlay()}
          aria-label={`${isPlaying ? "Pause" : "Play"} Main Dialogue for ${cardId}`}
          aria-pressed={isPlaying}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow-2xs transition hover:bg-amber-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <span aria-hidden="true" className="text-[11px] leading-none">
            {isPlaying ? "❚❚" : "▶"}
          </span>
          <span>{isPlaying ? "Pause" : "Listen"}</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="shrink-0 font-extrabold tracking-wide text-amber-900 uppercase">
              Main Dialogue
            </span>
            <span className="truncate font-semibold text-slate-800">
              “{mainDialogue}”
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-amber-200/80">
              <div
                className="h-full rounded-full bg-amber-500 transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-600">
              {hasError
                ? "Audio unavailable"
                : `${formatAudioTime(currentTime)} / ${formatAudioTime(duration)}`}
            </span>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label={`Playback speed for ${cardId}`}
        className="flex shrink-0 items-center gap-1"
      >
        {SPEED_OPTIONS.map((option) => {
          const active = playbackRate === option.rate;
          return (
            <button
              key={option.rate}
              type="button"
              data-audio-speed={String(option.rate)}
              aria-pressed={active}
              onClick={() => handleSelectSpeed(option.rate)}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
