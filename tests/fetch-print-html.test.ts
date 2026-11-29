import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type React from "react";
import { getReadingLevel, getReadingStory } from "@/curriculum/reading-catalog";

const { hookStates, hookStateRef, printHtmlInIframeMock } = vi.hoisted(() => ({
  hookStates: [] as unknown[],
  hookStateRef: { cursor: 0 },
  printHtmlInIframeMock: vi.fn(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    default: actual,
    useState: (initial: unknown) => {
      const idx = hookStateRef.cursor++;
      if (!(idx in hookStates)) {
        hookStates[idx] =
          typeof initial === "function"
            ? (initial as () => unknown)()
            : initial;
      }
      const setState = (next: unknown) => {
        hookStates[idx] =
          typeof next === "function"
            ? (next as (prev: unknown) => unknown)(hookStates[idx])
            : next;
      };
      return [hookStates[idx], setState];
    },
  };
});

vi.mock("@/lib/print-html-iframe", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/print-html-iframe")
  >("@/lib/print-html-iframe");
  return {
    ...actual,
    printHtmlInIframe: printHtmlInIframeMock,
  };
});

import { fetchPrintHtml } from "@/lib/fetch-print-html";
import { ReadingQuickViewClient } from "@/components/reading/ReadingQuickViewClient";

function findPrintButton(node: React.ReactNode): React.ReactElement | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findPrintButton(child);
      if (found) return found;
    }
    return null;
  }
  const el = node as React.ReactElement<{
    onClick?: () => Promise<void>;
    disabled?: boolean;
    children?: React.ReactNode;
  }>;
  if (
    el.type === "button" &&
    typeof el.props?.onClick === "function" &&
    "disabled" in el.props
  ) {
    return el;
  }
  return findPrintButton(el.props?.children);
}

describe("fetchPrintHtml", () => {
  beforeEach(() => {
    hookStates.length = 0;
    hookStateRef.cursor = 0;
    printHtmlInIframeMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds query string from Record or URLSearchParams and maps { html, title } to { bodyHtml, title }", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({ html: "<div>sheet</div>", title: "عنوان" }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        )
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const fromRecord = await fetchPrintHtml("/api/print-html", {
      grade: "K",
      lesson: "1",
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/print-html?grade=K&lesson=1");
    expect(fromRecord).toEqual({
      bodyHtml: "<div>sheet</div>",
      title: "عنوان",
    });

    const params = new URLSearchParams({
      unit: "L1-U1",
      layout: "teacher-sheet",
    });
    const fromParams = await fetchPrintHtml("/api/english-print-html", params);
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/english-print-html?unit=L1-U1&layout=teacher-sheet"
    );
    expect(fromParams).toEqual({
      bodyHtml: "<div>sheet</div>",
      title: "عنوان",
    });
  });

  it("throws an Error when response.ok is false", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("Server error", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchPrintHtml("/api/reading-print-html", { level: "level-1" })
    ).rejects.toThrow("Print HTML request failed (500)");
  });

  it("preserves ReadingQuickViewClient silent behavior when fetchPrintHtml fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("Not found", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);

    const level = getReadingLevel("level-1")!;
    const story = getReadingStory("level-1", 1)!;

    hookStateRef.cursor = 0;
    const tree = ReadingQuickViewClient({
      level,
      story,
      initialView: "answer-key",
      tashkeelMode: "full",
    });
    const printBtn = findPrintButton(tree);
    expect(printBtn).not.toBeNull();

    const onClick = (printBtn!.props as { onClick: () => Promise<void> })
      .onClick;
    await expect(onClick()).resolves.toBeUndefined();
    expect(printHtmlInIframeMock).not.toHaveBeenCalled();

    // Verify isPrinting returned to false
    hookStateRef.cursor = 0;
    const afterTree = ReadingQuickViewClient({
      level,
      story,
      initialView: "answer-key",
      tashkeelMode: "full",
    });
    const afterBtn = findPrintButton(afterTree);
    expect((afterBtn!.props as { disabled: boolean }).disabled).toBe(false);
  });
});
