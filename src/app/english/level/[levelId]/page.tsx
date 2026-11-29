import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAcquisitionLevel,
  getAcquisitionLevels,
} from "@/curriculum/english-catalog";
import { LEVEL_THEME } from "@/components/english/EnglishHubCards";
import { EnglishLevelUnitsView } from "@/components/english/EnglishLevelUnitsView";
import type { AcquisitionLevelId } from "@/domain/english-types";

interface PageProps {
  params: Promise<{ levelId: string }>;
}

export async function generateStaticParams(): Promise<
  Array<{ levelId: AcquisitionLevelId }>
> {
  return getAcquisitionLevels().map((level) => ({ levelId: level.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { levelId } = await params;
  const level = getAcquisitionLevel(levelId as AcquisitionLevelId);
  if (!level) {
    return { title: "المستوى غير موجود — أُسُس" };
  }
  const orderLabelAr = LEVEL_THEME[level.id].orderLabelAr;
  return {
    title: `أُسُس — ${orderLabelAr}: ${level.name_ar} (${level.id})`,
    description: level.focus_ar,
  };
}

export default async function EnglishLevelPage({
  params,
}: PageProps): Promise<React.ReactElement> {
  const { levelId } = await params;
  const level = getAcquisitionLevel(levelId as AcquisitionLevelId);
  if (!level) {
    notFound();
  }

  return <EnglishLevelUnitsView level={level} />;
}
