import { load } from "cheerio";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const monthNumbers = new Map([
  ["january", "01"],
  ["february", "02"],
  ["march", "03"],
  ["april", "04"],
  ["may", "05"],
  ["june", "06"],
  ["july", "07"],
  ["august", "08"],
  ["september", "09"],
  ["october", "10"],
  ["november", "11"],
  ["december", "12"],
]);

export function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseDisplayedDate(value) {
  const match = String(value ?? "")
    .replace(/,/g, "")
    .match(
      /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})\s+(\d{4})/i,
    );
  if (!match) return null;

  return `${match[3]}-${monthNumbers.get(match[1].toLowerCase())}-${match[2].padStart(2, "0")}`;
}

function isNewsletterUrl(href, archiveUrl) {
  const url = new URL(href, archiveUrl);
  return /^\/newsletter\/[^/]+\/?$/.test(url.pathname);
}

export function discoverArchiveEntries(html, archiveUrl) {
  const $ = load(html);
  const entries = [];
  const seenUrls = new Set();

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    if (!href || !isNewsletterUrl(href, archiveUrl)) return;

    const time = $(element).find("time").first();
    const date =
      time.attr("datetime") ??
      parseDisplayedDate(time.text() || $(element).text());
    if (!isValidDate(date ?? "")) return;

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

export async function readIssueIndex(indexPath) {
  try {
    const index = JSON.parse(await readFile(indexPath, "utf8"));
    if (
      !index ||
      typeof index !== "object" ||
      !index.issues ||
      typeof index.issues !== "object"
    ) {
      throw new Error("Newsletter issue index must contain an issues object.");
    }
    return index;
  } catch (error) {
    if (error.code === "ENOENT") return { issues: {} };
    throw error;
  }
}

export function mergeIssueIndex(index, entries) {
  const issues = { ...index.issues };
  const newEntries = [];

  for (const entry of entries) {
    if (issues[entry.issueUrl]) continue;
    issues[entry.issueUrl] = { date: entry.date };
    newEntries.push(entry);
  }

  return { index: { issues }, newEntries };
}

export async function writeIssueIndex(indexPath, index) {
  await mkdir(path.dirname(indexPath), { recursive: true });
  const temporary = `${indexPath}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(index, null, 2)}\n`);
  await rename(temporary, indexPath);
}
