import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  isValidDate,
  mergeIssueIndex,
  readIssueIndex,
  writeIssueIndex,
} from "./collector/archive.js";
import {
  defaultMaximumArticles,
  discoverArchiveEntriesWithBrowser,
} from "./collector/archive-browser.js";
import { writeAssetPair } from "./collector/assets.js";
import { extractGamesPair } from "./collector/extract.js";
import { writeManifestRound } from "./collector/manifest.js";
import {
  addOutcome,
  createReport,
  serializeReport,
} from "./collector/report.js";

function issueDateFromUrl(issueUrl) {
  const match = issueUrl.match(
    /(january|february|march|april|may|june|july|august|september|october|november|december)-(\d{1,2})-(\d{4})/i,
  );
  if (!match) throw new Error("The issue URL must include a publication date.");
  const month =
    [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ].indexOf(match[1].toLowerCase()) + 1;
  const issueDate = `${match[3]}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}`;
  return { issueDate, dateId: issueDate.replaceAll("-", "") };
}

function roundFromPair({ dateId, issueDate, issueUrl, pair, assets }) {
  return {
    id: dateId,
    prompt: "Which image is real?",
    choices: [
      {
        id: "real",
        label: "Image A",
        imageSrc: `./assets/rounds/${assets.real}`,
        alt: pair.real.alt,
      },
      {
        id: "fake",
        label: "Image B",
        imageSrc: `./assets/rounds/${assets.fake}`,
        alt: pair.fake.alt,
      },
    ],
    realChoiceId: "real",
    provenance: { issue: { date: issueDate, location: issueUrl } },
  };
}

export async function runCollector({
  issueUrl,
  issueDate: providedIssueDate,
  replaceDateId,
  rootDirectory = process.cwd(),
  fetchImplementation = fetch,
}) {
  const report = createReport();
  let dateId;
  let issueDate;
  try {
    if (providedIssueDate) {
      if (!isValidDate(providedIssueDate)) {
        throw new Error("--issue-date must use YYYY-MM-DD.");
      }
      issueDate = providedIssueDate;
      dateId = issueDate.replaceAll("-", "");
    } else {
      ({ dateId, issueDate } = issueDateFromUrl(issueUrl));
    }
    if (replaceDateId && replaceDateId !== dateId)
      throw new Error("--replace must match the issue date as YYYYMMDD.");
    const response = await fetchImplementation(issueUrl);
    if (!response.ok)
      throw new Error(`Unable to retrieve issue (${response.status}).`);
    const pair = await extractGamesPair(await response.text(), issueUrl);
    const assets = await writeAssetPair({
      dateId,
      pair,
      assetsDirectory: path.join(rootDirectory, "assets", "rounds"),
      fetchImplementation,
      replace: replaceDateId === dateId,
      reuseExisting: true,
    });
    await writeManifestRound({
      manifestPath: path.join(rootDirectory, "data", "rounds.json"),
      round: roundFromPair({ dateId, issueDate, issueUrl, pair, assets }),
      replaceDateId,
    });
    addOutcome(report, { status: "created", issueUrl, issueDate });
  } catch (error) {
    let status = "failed";
    if (error.code === "DUPLICATE_DATE") {
      status = "duplicate";
    } else if (
      error.code?.endsWith("LABEL") ||
      error.code === "MISSING_GAMES"
    ) {
      status = "skipped";
    }
    addOutcome(report, {
      status,
      issueUrl,
      issueDate: issueDate ?? null,
      reason: error.code ?? error.message,
    });
  }
  return report;
}

export async function runArchiveCollector({
  rootDirectory = process.cwd(),
  archiveUrl = "https://www.thedeepview.com/newsletter",
  discoverEntries,
  fetchImplementation = fetch,
  onProgress = () => {},
  maximumArticles = defaultMaximumArticles,
}) {
  const indexPath = path.join(rootDirectory, "data", "newsletter-issues.json");
  onProgress({ type: "archive-start" });
  const [index, entries] = await Promise.all([
    readIssueIndex(indexPath),
    discoverEntries(archiveUrl, { onProgress, maximumArticles }),
  ]);
  const merged = mergeIssueIndex(index, entries);
  onProgress({
    type: "archive-complete",
    discoveredCount: entries.length,
    pendingCount: merged.newEntries.length,
  });

  const report = createReport();
  const processedEntries = [];
  for (const [entryIndex, entry] of merged.newEntries.entries()) {
    const issueReport = await runCollector({
      issueUrl: entry.issueUrl,
      issueDate: entry.date,
      rootDirectory,
      fetchImplementation,
    });
    report.outcomes.push(...issueReport.outcomes);
    if (
      issueReport.outcomes.some(
        (outcome) =>
          outcome.status === "created" || outcome.status === "duplicate",
      )
    ) {
      processedEntries.push(entry);
    }
    onProgress({
      type: "issue-complete",
      completedCount: entryIndex + 1,
      totalCount: merged.newEntries.length,
      outcome: issueReport.outcomes[0],
    });
  }
  await writeIssueIndex(
    indexPath,
    mergeIssueIndex(index, processedEntries).index,
  );
  return report;
}

export async function runIssueIndexCollector({
  rootDirectory = process.cwd(),
  fetchImplementation = fetch,
  maximumArticles = defaultMaximumArticles,
}) {
  const indexPath = path.join(rootDirectory, "data", "newsletter-issues.json");
  const index = await readIssueIndex(indexPath);
  const entries = Object.entries(index.issues)
    .map(([issueUrl, issue]) => ({ issueUrl, date: issue.date }))
    .slice(0, maximumArticles);
  const report = createReport();

  for (const entry of entries) {
    const issueReport = await runCollector({
      issueUrl: entry.issueUrl,
      issueDate: entry.date,
      rootDirectory,
      fetchImplementation,
    });
    report.outcomes.push(...issueReport.outcomes);
  }

  return report;
}

function writeArchiveProgress(progress) {
  if (progress.type === "archive-start") {
    process.stderr.write("Discovering newsletter archive...\n");
  } else if (progress.type === "archive-page") {
    process.stderr.write(`  Found ${progress.issueCount} archive issues...\n`);
  } else if (progress.type === "archive-complete") {
    process.stderr.write(
      `Archive discovery complete: ${progress.discoveredCount} issues found, ${progress.pendingCount} pending extraction.\n`,
    );
  } else if (progress.type === "issue-complete") {
    process.stderr.write(
      `  [${progress.completedCount}/${progress.totalCount}] ${progress.outcome.status}: ${progress.outcome.issueUrl}\n`,
    );
  }
}

function parseArguments(argumentsList) {
  const issueIndex = argumentsList.indexOf("--issue-url");
  const issueDateIndex = argumentsList.indexOf("--issue-date");
  const replaceIndex = argumentsList.indexOf("--replace");
  const maximumArticlesIndex = argumentsList.indexOf("--max-articles");
  const fromIssueIndex = argumentsList.includes("--from-issue-index");
  const maximumArticles =
    maximumArticlesIndex === -1
      ? defaultMaximumArticles
      : Number(argumentsList[maximumArticlesIndex + 1]);
  if (!Number.isSafeInteger(maximumArticles) || maximumArticles < 1) {
    throw new Error("--max-articles must be a positive integer.");
  }
  if (fromIssueIndex && issueIndex !== -1) {
    throw new Error("--from-issue-index cannot be combined with --issue-url.");
  }
  return {
    issueUrl: issueIndex === -1 ? null : argumentsList[issueIndex + 1],
    issueDate:
      issueDateIndex === -1 ? undefined : argumentsList[issueDateIndex + 1],
    replaceDateId:
      replaceIndex === -1 ? undefined : argumentsList[replaceIndex + 1],
    maximumArticles,
    fromIssueIndex,
  };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const {
    issueUrl,
    issueDate,
    replaceDateId,
    maximumArticles,
    fromIssueIndex,
  } = parseArguments(process.argv.slice(2));
  const report = fromIssueIndex
    ? await runIssueIndexCollector({ maximumArticles })
    : issueUrl
      ? await runCollector({ issueUrl, issueDate, replaceDateId })
      : await runArchiveCollector({
          discoverEntries: discoverArchiveEntriesWithBrowser,
          onProgress: writeArchiveProgress,
          maximumArticles,
        });
  process.stdout.write(serializeReport(report));
  process.exitCode = report.outcomes.some(
    (outcome) => outcome.status === "failed",
  )
    ? 1
    : 0;
}
