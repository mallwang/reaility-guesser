import path from "node:path";
import { pathToFileURL } from "node:url";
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
  replaceDateId,
  rootDirectory = process.cwd(),
  fetchImplementation = fetch,
}) {
  const report = createReport();
  let dateId;
  let issueDate;
  try {
    ({ dateId, issueDate } = issueDateFromUrl(issueUrl));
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

function parseArguments(argumentsList) {
  const issueIndex = argumentsList.indexOf("--issue-url");
  const replaceIndex = argumentsList.indexOf("--replace");
  return {
    issueUrl: issueIndex === -1 ? null : argumentsList[issueIndex + 1],
    replaceDateId:
      replaceIndex === -1 ? undefined : argumentsList[replaceIndex + 1],
  };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const { issueUrl, replaceDateId } = parseArguments(process.argv.slice(2));
  if (!issueUrl) {
    console.error(
      "Usage: node scripts/collect-newsletter-rounds.js --issue-url <URL> [--replace YYYYMMDD]",
    );
    process.exitCode = 1;
  } else {
    const report = await runCollector({ issueUrl, replaceDateId });
    process.stdout.write(serializeReport(report));
    process.exitCode = report.outcomes.some(
      (outcome) => outcome.status === "failed",
    )
      ? 1
      : 0;
  }
}
