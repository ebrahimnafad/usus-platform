import React from "react";
import { NextRequest, NextResponse } from "next/server";
import { getEnglishUnit } from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { PrintableEnglishCardDeck } from "@/components/english/PrintableEnglishCardDeck";
import { wrapPrintSheetsHtml } from "@/lib/print-html-iframe";
import { resolveQrOrigin } from "@/lib/qr";

export const runtime = "nodejs";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const unitId = request.nextUrl.searchParams.get("unit") ?? "L1-U1";
  const layout =
    request.nextUrl.searchParams.get("layout") === "cards-4up-a6"
      ? "cards-4up-a6"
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

  if (layout === "cards-4up-a6") {
    const markup = renderToStaticMarkup(
      React.createElement(PrintableEnglishCardDeck, { unit, qrOrigin })
    );
    return NextResponse.json({
      html: markup,
      title: `Usus - 4-up A6 Cards - ${unit.unit_id} - ${unit.title}`,
    });
  }

  const markup = renderToStaticMarkup(
    React.createElement(PrintableEnglishTeacherSheet, { unit })
  );

  return NextResponse.json({
    html: wrapPrintSheetsHtml([markup]),
    title: `أُسُس - Teacher Sheet - ${unit.unit_id} - ${unit.title}`,
  });
}
