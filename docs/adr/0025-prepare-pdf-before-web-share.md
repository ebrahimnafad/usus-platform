# 0025 - Prepare the PDF before invoking Web Share

## Context

`navigator.share({ files })` only works while the document has **transient user activation** (~5 seconds in Chromium). The share flow used to resolve the printable HTML and render the PDF _after_ the tap, which takes 5–20 seconds depending on the payload and device (measured 5.1 s for one lesson on a fast desktop in a production build, 14–20 s in dev; phones are slower).

By the time `navigator.share` ran, the activation window had expired. Chromium rejects with `NotAllowedError: Must be handling a user gesture to perform a share request`. `sharePrintPdfFile` mapped every non-`AbortError` rejection to `"unsupported"`, so teachers on devices that _do_ support file sharing saw «المشاركة غير مدعومة هنا» and nothing else happened. This was reproducible on Android Chrome over HTTPS.

## Decision

1. **Prepare, then share.** The first tap on «مشاركة PDF» renders the PDF (`renderHtmlToPdfFile`) and caches the resulting `File` per `shareKey` (a caller-supplied string that identifies the current print options). The button is disabled while preparing and shows «جارٍ تجهيز PDF...». When the file is ready, the teacher is asked to tap again («الملف جاهز — اضغط «مشاركة»»); that tap calls `navigator.share` **synchronously**, inside a fresh activation window.
2. **Cache by payload key.** Re-tapping reuses the prepared `File` (for example after cancelling the OS share sheet) and changing any print option invalidates it. The cached file is discarded when the dialog closes.
3. **Do not render what cannot be shared.** `isPdfFileShareSupported()` probes `navigator.canShare({ files })` with a throwaway PDF `File` before any rendering, so browsers without file sharing get the message instantly instead of after a multi-second render.
4. **Separate failure from unsupported.** `sharePrintPdfFile` now returns `"failed"` for real share errors (`NotAllowedError`, `DataError`, OS refusal) and reserves `"unsupported"` for browsers that cannot share files at all. The UI shows «تعذّرت المشاركة» vs «المشاركة غير مدعومة هنا».
5. **No download fallback.** This preserves ADR-0017: sharing never silently saves the PDF to local storage.

## Consequences

- Sharing works on Android/iOS devices that support `navigator.share({ files })`, at the cost of a second tap after the PDF is rendered.
- No heavy PDF rendering happens in the background while the teacher configures print options, so opening the dialog stays responsive on phones.
- Any future change that renders the PDF inside the share handler reintroduces the activation bug; the regression test asserts that the prepared file is shared without re-rendering.
- If one-tap sharing is required later, the only compatible approach is preparing the PDF before the tap (for example while the dialog opens), which trades responsiveness for convenience.
- `scripts/scratch/verify-share-fix.mjs` replays the failure end-to-end: it emulates a browser that enforces the 5-second activation rule, asserts the first tap prepares the PDF, and asserts the second tap calls `navigator.share` within milliseconds.
