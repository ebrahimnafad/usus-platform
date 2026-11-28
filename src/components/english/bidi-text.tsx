import React from "react";

/**
 * Matches inline `/IPA/` transcriptions, single-quoted English phrases, or
 * standalone/multi-word Latin runs inside Arabic prose so they can be
 * isolated in `<span dir="ltr" style={{ unicodeBidi: "isolate" }}>`.
 */
const BIDI_LTR_SEGMENT_RE =
  /\/[^\s/\u0600-\u06FF][^/\n\u0600-\u06FF]*\/|'[^'\n\u0600-\u06FF]*[A-Za-z][^'\n\u0600-\u06FF]*'|[A-Za-z][A-Za-z0-9'._-]*(?:(?:\s*\/\s*|\s+[,;:]?\s*|\s+)[A-Za-z0-9'._-]+)*(?:\.\.\.|!)?/g;

export interface LtrIsolateProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps an explicit LTR span (English title, ID, or IPA) with
 * `unicode-bidi: isolate` inside an RTL Arabic sentence.
 */
export function LtrIsolate({
  children,
  className,
}: LtrIsolateProps): React.ReactElement {
  return (
    <span dir="ltr" className={className} style={{ unicodeBidi: "isolate" }}>
      {children}
    </span>
  );
}

export interface BidiTextProps {
  text: string;
}

/**
 * Renders plain-text Arabic curriculum copy while automatically wrapping
 * inline English words, phrases, and `/IPA/` transcriptions in LTR-isolated
 * spans so punctuation and parentheses never flip in RTL flow.
 */
export function BidiText({ text }: BidiTextProps): React.ReactNode {
  if (!text) return text;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let matchIndex = 0;

  BIDI_LTR_SEGMENT_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = BIDI_LTR_SEGMENT_RE.exec(text)) !== null) {
    const start = match.index;
    const matched = match[0];

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }

    nodes.push(<LtrIsolate key={matchIndex++}>{matched}</LtrIsolate>);

    lastIndex = start + matched.length;
  }

  if (lastIndex === 0) {
    return text;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
}
