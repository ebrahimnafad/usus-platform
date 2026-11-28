import React from "react";

/**
 * Pattern source matching an atomic inline LTR unit inside Arabic prose:
 * 1. Parenthesized Latin/IPA expressions containing no Arabic characters
 *    (e.g. `(look / point)`, `(It is a... / This is my...)`, `(/stændʌp/)`)
 * 2. Slash-delimited `/IPA/` transcriptions (e.g. `/ənˈæpəl/`, `/t̬/`)
 * 3. Single- or double-quoted English words/phrases (e.g. `'an apple'`, `'stand_up'`)
 * 4. HTTP(S) URLs
 * 5. Standalone Latin words, phrases, or identifiers (e.g. `L1-U1-01`, `a/an`, `apple`)
 *
 * Kept as a stateless pattern source (never a module-level `/g` RegExp instance)
 * so text segmentation has zero shared mutable `lastIndex` state across renders.
 */
const ATOMIC_LTR_TOKEN_PATTERN =
  /\([^()\n\u0600-\u06FF]*(?:[A-Za-z]|\/[^\s/\u0600-\u06FF][^/\n\u0600-\u06FF]*\/)[^()\n\u0600-\u06FF]*\)|\/[^\s/\u0600-\u06FF][^/\n\u0600-\u06FF]*\/|'[^'\n\u0600-\u06FF]*[A-Za-z][^'\n\u0600-\u06FF]*'|"[^"\n\u0600-\u06FF]*[A-Za-z][^"\n\u0600-\u06FF]*"|https?:\/\/[^\s)\]\u0600-\u06FF]*[A-Za-z0-9/_#-]|[A-Za-z][A-Za-z0-9']*(?:[._/-][A-Za-z0-9']+)*(?:\.\.\.|[!?])?/
    .source;

/**
 * Matches pure whitespace or ASCII connectors between two consecutive atomic
 * LTR tokens (with zero Arabic letters or Arabic punctuation) so cohesive runs
 * like `'stand_up' (/stændʌp/)`, `'an apple' (/ənˈæpəl/)`, and
 * `sit down / stand up` merge into a single LTR isolate.
 */
const COHESIVE_LTR_CONNECTOR_RE = /^(?:\s+|\s*[/,;:\-.!?&+\u00B7\u2013]+\s*)$/;

/**
 * Trailing ASCII sentence punctuation attached to standalone English-only text
 * (when the input string contains no Arabic script at all).
 */
const STANDALONE_LTR_TRAILING_PUNCT_RE = /^[.!?'")\]]+$/;

export interface BidiTextSegment {
  text: string;
  isLtr: boolean;
}

/**
 * Deterministically partitions a mixed Arabic/English string into ordered
 * plain-text and LTR-isolated segments without mutating shared module state.
 */
export function segmentBidiText(text: string): BidiTextSegment[] {
  if (!text) return [];

  const matcher = new RegExp(ATOMIC_LTR_TOKEN_PATTERN, "g");
  const spans: Array<{ start: number; end: number }> = [];

  for (const match of text.matchAll(matcher)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    const prev = spans[spans.length - 1];

    if (prev && COHESIVE_LTR_CONNECTOR_RE.test(text.slice(prev.end, start))) {
      prev.end = end;
    } else {
      spans.push({ start, end });
    }
  }

  if (spans.length === 0) {
    return [{ text, isLtr: false }];
  }

  // When the entire input contains no Arabic script, keep trailing ASCII
  // sentence punctuation inside the final LTR segment rather than splitting it.
  if (!/[\u0600-\u06FF]/.test(text)) {
    const lastSpan = spans[spans.length - 1];
    const trailing = text.slice(lastSpan.end);
    if (trailing && STANDALONE_LTR_TRAILING_PUNCT_RE.test(trailing)) {
      lastSpan.end = text.length;
    }
  }

  const segments: BidiTextSegment[] = [];
  let lastIndex = 0;

  for (const span of spans) {
    if (span.start > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, span.start),
        isLtr: false,
      });
    }

    segments.push({
      text: text.slice(span.start, span.end),
      isLtr: true,
    });

    lastIndex = span.end;
  }

  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      isLtr: false,
    });
  }

  return segments;
}

export interface LtrIsolateProps {
  children: React.ReactNode;
  className?: string;
  lang?: string;
}

/**
 * Wraps an explicit LTR span (English title, ID, URL, or IPA) with
 * `unicode-bidi: isolate` inside an RTL Arabic sentence.
 */
export function LtrIsolate({
  children,
  className,
  lang,
}: LtrIsolateProps): React.ReactElement {
  return (
    <span
      dir="ltr"
      lang={lang}
      className={className}
      style={{ unicodeBidi: "isolate" }}
    >
      {children}
    </span>
  );
}

export interface BidiTextProps {
  text: string;
}

/**
 * Renders plain-text Arabic curriculum copy while automatically wrapping
 * inline English words, phrases, identifiers, URLs, and `/IPA/` transcriptions
 * in LTR-isolated spans so punctuation and parentheses never flip in RTL flow.
 */
export function BidiText({ text }: BidiTextProps): React.ReactNode {
  if (!text) return text;

  const segments = segmentBidiText(text);
  if (segments.length <= 1 && !segments[0]?.isLtr) {
    return text;
  }

  let ltrKey = 0;
  return (
    <>
      {segments.map((segment) =>
        segment.isLtr ? (
          <LtrIsolate key={ltrKey++}>{segment.text}</LtrIsolate>
        ) : (
          segment.text
        )
      )}
    </>
  );
}
