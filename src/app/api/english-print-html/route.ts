import React from "react";
import { NextRequest, NextResponse } from "next/server";
import { getEnglishUnit } from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import {
  PrintableEnglishCardDeck,
  PrintableEnglishFoldDeck,
} from "@/components/english/PrintableEnglishCardDeck";
import { wrapPrintSheetsHtml } from "@/lib/print-html-iframe";
import { resolveQrOrigin } from "@/lib/qr";

import type { EnglishUnit } from "@/domain/english-types";

export const runtime = "nodejs";

type PrintLayoutKey = "cards-2up-fold" | "cards-4up-a6" | "teacher-sheet";

const PRINT_LAYOUT_BUILDERS: Record<
  PrintLayoutKey,
  {
    title: (unit: EnglishUnit) => string;
    render: (
      unit: EnglishUnit,
      qrOrigin: string,
      renderToStaticMarkup: (el: React.ReactElement) => string,
      options?: { dashboardOnly?: boolean }
    ) => string;
  }
> = {
  "cards-2up-fold": {
    title: (unit) =>
      `Usus - 2-up A6 Fold-and-Cut Cards - ${unit.unit_id} - ${unit.title}`,
    render: (unit, qrOrigin, renderToStaticMarkup) =>
      renderToStaticMarkup(
        React.createElement(PrintableEnglishFoldDeck, { unit, qrOrigin })
      ),
  },
  "cards-4up-a6": {
    title: (unit) => `Usus - 4-up A6 Cards - ${unit.unit_id} - ${unit.title}`,
    render: (unit, qrOrigin, renderToStaticMarkup) =>
      renderToStaticMarkup(
        React.createElement(PrintableEnglishCardDeck, { unit, qrOrigin })
      ),
  },
  "teacher-sheet": {
    title: (unit) => `أُسُس - Teacher Sheet - ${unit.unit_id} - ${unit.title}`,
    render: (unit, qrOrigin, renderToStaticMarkup, options) =>
      wrapPrintSheetsHtml([
        renderToStaticMarkup(
          React.createElement(PrintableEnglishTeacherSheet, {
            unit,
            qrOrigin,
            dashboardOnly: options?.dashboardOnly ?? false,
          })
        ),
      ]),
  },
};

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const unitId = request.nextUrl.searchParams.get("unit") ?? "L1-U1";
  const rawLayout = request.nextUrl.searchParams.get("layout");
  const layout: PrintLayoutKey =
    rawLayout && rawLayout in PRINT_LAYOUT_BUILDERS
      ? (rawLayout as PrintLayoutKey)
      : "teacher-sheet";
  const explicitOrigin =
    request.nextUrl.searchParams.get("origin") ?? undefined;
  const requestOrigin =
    request.nextUrl.origin && request.nextUrl.origin !== "null"
      ? request.nextUrl.origin
      : undefined;
  const qrOrigin = resolveQrOrigin(explicitOrigin ?? requestOrigin);

  const unit = getEnglishUnit(unitId);

  if (!unit) {
    return NextResponse.json(
      { error: "English unit not found" },
      { status: 404 }
    );
  }

  const dashboardOnly =
    request.nextUrl.searchParams.get("mode") === "dashboard";
  const builder = PRINT_LAYOUT_BUILDERS[layout];
  return NextResponse.json({
    html: builder.render(unit, qrOrigin, renderToStaticMarkup, {
      dashboardOnly,
    }),
    title: builder.title(unit),
  });
}
