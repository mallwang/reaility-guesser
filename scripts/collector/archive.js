import { load } from "cheerio";

function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function discoverArchiveEntries(html, archiveUrl) {
  const $ = load(html);
  const entries = [];
  const seenUrls = new Set();

  $("article, li, section, div").each((_, element) => {
    const date = $(element).find("time[datetime]").first().attr("datetime");
    const href = $(element).find("a[href]").first().attr("href");
    if (!isValidDate(date ?? "") || !href) return;

    const issueUrl = new URL(href, archiveUrl).href;
    if (seenUrls.has(issueUrl)) return;
    seenUrls.add(issueUrl);
    entries.push({ date, issueUrl });
  });

  return entries;
}

export async function fetchArchiveEntries({
  archiveUrl,
  fetchImplementation = fetch,
}) {
  const response = await fetchImplementation(archiveUrl);
  if (!response.ok) {
    throw new Error(
      `Unable to retrieve newsletter archive (${response.status}).`,
    );
  }

  return discoverArchiveEntries(await response.text(), archiveUrl);
}
