import React from "react";
import { NextRequest, NextResponse } from "next/server";
import { getEnglishUnit } from "@/curriculum/english-catalog";
import { PrintableEnglishTeacherSheet } from "@/components/english/PrintableEnglishTeacherSheet";
import { wrapPrintSheetsHtml } from "@/lib/print-html-iframe";

export const runtime = "nodejs";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const unitId = request.nextUrl.searchParams.get("unit") ?? "L1-U1";
  const unit = getEnglishUnit(unitId);

  if (!unit) {
    return NextResponse.json(
      { error: "English unit not found" },
      { status: 404 }
    );
  }

  const markup = renderToStaticMarkup(
    React.createElement(PrintableEnglishTeacherSheet, { unit })
  );

  return NextResponse.json({
    html: wrapPrintSheetsHtml([markup]),
    title: `أُسُس - Teacher Sheet - ${unit.unit_id} - ${unit.title}`,
  });
}
