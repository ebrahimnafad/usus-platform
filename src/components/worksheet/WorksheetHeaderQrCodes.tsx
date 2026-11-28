import React from "react";
import type { GradeId, WorksheetDifficultyMode } from "@/domain/types";
import type { ReadingLevelId } from "@/domain/reading-types";
import {
  buildQuickViewUrl,
  buildReadingQuickViewUrl,
  generateQrSvgPath,
  type QuickViewTarget,
} from "@/lib/qr";
import type { TashkeelMode } from "@/lib/reading-scaffold";

export interface QrCodeSvgProps {
  value: string;
  sizePx?: number;
  quietZone?: number;
  fill?: string;
  ariaLabel?: string;
}

export function QrCodeSvg({
  value,
  sizePx = 44,
  quietZone = 2,
  fill = "#0f172a",
  ariaLabel,
}: QrCodeSvgProps): React.ReactElement {
  const { size, path } = generateQrSvgPath(value);
  const offset = -quietZone;
  const extent = size + quietZone * 2;
  const viewBox = `${offset} ${offset} ${extent} ${extent}`;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={viewBox}
      shapeRendering="crispEdges"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : "true"}
      focusable={ariaLabel ? undefined : "false"}
    >
      {quietZone > 0 && (
        <rect
          x={offset}
          y={offset}
          width={extent}
          height={extent}
          fill="#ffffff"
        />
      )}
      <path d={path} fill={fill} />
    </svg>
  );
}

export interface QrCodeBadgeProps {
  view: QuickViewTarget;
  href: string;
}

export interface WorksheetHeaderQrCodeProps {
  view: QuickViewTarget;
  grade: GradeId;
  lessonNumber: number;
  seed: string;
  difficultyLevel: WorksheetDifficultyMode;
  qrOrigin?: string;
}

export interface ReadingHeaderQrCodeProps {
  view: QuickViewTarget;
  levelId: ReadingLevelId;
  storyNumber: number;
  tashkeelMode?: TashkeelMode;
  qrOrigin?: string;
}

const QR_META: Record<
  QuickViewTarget,
  { labelAr: string; testId: string; borderClass: string }
> = {
  "answer-key": {
    labelAr: "الإجابة",
    testId: "qr-answer-key",
    borderClass: "border-emerald-300",
  },
  "teacher-notes": {
    labelAr: "للمعلم",
    testId: "qr-teacher-notes",
    borderClass: "border-indigo-300",
  },
};

export function QrCodeBadge({
  view,
  href,
}: QrCodeBadgeProps): React.ReactElement {
  const item = QR_META[view];

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-qr-link={item.testId}
      aria-label={item.labelAr}
      className="group flex shrink-0 flex-col items-center gap-0.5 text-center no-underline"
    >
      <span
        className={`inline-flex rounded-md border ${item.borderClass} bg-white p-0.5 shadow-2xs transition-transform group-hover:scale-105`}
      >
        <QrCodeSvg value={href} sizePx={44} />
      </span>
      <span className="text-[12px] font-bold leading-none text-slate-700">
        {item.labelAr}
      </span>
    </a>
  );
}

export function WorksheetHeaderQrCode({
  view,
  grade,
  lessonNumber,
  seed,
  difficultyLevel,
  qrOrigin,
}: WorksheetHeaderQrCodeProps): React.ReactElement {
  const href = buildQuickViewUrl({
    origin: qrOrigin,
    grade,
    lessonNumber,
    seed,
    difficultyLevel,
    view,
  });
  return <QrCodeBadge view={view} href={href} />;
}

export function ReadingHeaderQrCode({
  view,
  levelId,
  storyNumber,
  tashkeelMode = "full",
  qrOrigin,
}: ReadingHeaderQrCodeProps): React.ReactElement {
  const href = buildReadingQuickViewUrl({
    origin: qrOrigin,
    levelId,
    storyNumber,
    tashkeelMode,
    view,
  });
  return <QrCodeBadge view={view} href={href} />;
}
