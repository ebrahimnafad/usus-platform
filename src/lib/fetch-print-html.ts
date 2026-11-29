/**
 * Fetches pre-rendered printable HTML and its sanitized document title from a
 * `/api/*-print-html` endpoint.
 */
export async function fetchPrintHtml(
  endpoint: string,
  params: Record<string, string> | URLSearchParams
): Promise<{ bodyHtml: string; title: string }> {
  const searchParams =
    params instanceof URLSearchParams ? params : new URLSearchParams(params);
  const query = searchParams.toString();
  const url = query ? `${endpoint}?${query}` : endpoint;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Print HTML request failed (${response.status})`);
  }
  const data = (await response.json()) as { html: string; title: string };
  return { bodyHtml: data.html, title: data.title };
}
