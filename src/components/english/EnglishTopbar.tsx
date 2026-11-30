import React from "react";
import Link from "next/link";
import {
  Breadcrumbs,
  type BreadcrumbSegment,
} from "@/components/layout/breadcrumbs";

export interface EnglishTopbarProps {
  segments: BreadcrumbSegment[];
  actions: React.ReactNode;
  className?: string;
}

export function EnglishTopbar({
  segments,
  actions,
  className = "",
}: EnglishTopbarProps): React.ReactElement {
  return (
    <div
      dir="rtl"
      lang="ar"
      className={`sticky top-0 z-40 border-b border-slate-900/10 bg-white/80 backdrop-blur-md ${className}`.trim()}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-lg font-black text-slate-900 transition hover:opacity-85"
            title="العودة إلى بوابة أُسُس"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-base text-white shadow-sm">
              💬
            </span>
            <span>أُسُس</span>
          </Link>
          <span className="font-bold text-slate-300">/</span>
          <Breadcrumbs
            segments={segments}
            className="min-w-0"
            listClassName="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500 max-sm:[&>li:not(:last-child)]:hidden"
            activeItemClassName="truncate text-amber-700 font-extrabold"
            linkClassName="hover:text-slate-900 transition"
          />
        </div>

        {actions}
      </div>
    </div>
  );
}
