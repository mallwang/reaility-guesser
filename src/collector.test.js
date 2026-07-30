import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  discoverArchiveEntries,
  mergeIssueIndex,
  readIssueIndex,
} from "../scripts/collector/archive.js";
import { writeAssetPair } from "../scripts/collector/assets.js";
import { extractGamesPair } from "../scripts/collector/extract.js";
import {
  mergeRound,
  writeManifestRound,
} from "../scripts/collector/manifest.js";
import {
  runArchiveCollector,
  runCollector,
  runIssueIndexCollector,
} from "../scripts/collect-newsletter-rounds.js";

const fixtureDirectory = new URL(
  "../scripts/fixtures/newsletter/",
  import.meta.url,
);

async function readFixture(name) {
  return readFile(new URL(name, fixtureDirectory), "utf8");
}

function imageResponse(body, contentType = "image/jpeg") {
  return new Response(body, { headers: { "content-type": contentType } });
}

test("discovers dated archive issue links", async () => {
  const entries = discoverArchiveEntries(
    await readFixture("archive.html"),
    "https://www.thedeepview.com/archive",
  );

  assert.deepEqual(entries, [
    {
      date: "2026-07-30",
      issueUrl:
        "https://www.thedeepview.com/newsletter/why-the-first-amendment-should-protect-ai-speech",
    },
    {
      date: "2026-07-23",
      issueUrl:
        "https://www.thedeepview.com/newsletter/openai-s-hugging-face-breach-is-a-warning-shot",
    },
  ]);
});

test("merges issue URLs idempotently while retaining same-date issues", () => {
  const first = {
    issues: {
      "https://example.test/newsletter/first": { date: "2026-07-30" },
    },
  };
  const discovered = [
    { date: "2026-07-30", issueUrl: "https://example.test/newsletter/first" },
    { date: "2026-07-30", issueUrl: "https://example.test/newsletter/second" },
  ];

  assert.deepEqual(mergeIssueIndex(first, discovered), {
    index: {
      issues: {
        "https://example.test/newsletter/first": { date: "2026-07-30" },
        "https://example.test/newsletter/second": { date: "2026-07-30" },
      },
    },
    newEntries: [discovered[1]],
  });
});

test("extracts exactly one labelled real and fake pair from Games", async () => {
  const pair = await extractGamesPair(
    await readFixture("valid-pair.html"),
    "https://www.thedeepview.com/newsletter/july-30-2026",
  );

  assert.deepEqual(pair, {
    real: {
      url: "https://images.example.test/first.jpg",
      alt: "A misty mountain valley",
    },
    fake: {
      url: "https://images.example.test/second.png",
      alt: "A city street at dusk",
    },
  });
});

test("extracts source-labelled images after a styled Games marker", async () => {
  const pair = await extractGamesPair(
    await readFixture("source-labelled-pair.html"),
    "https://www.thedeepview.com/newsletter/current-layout",
  );

  assert.deepEqual(pair, {
    real: {
      url: "https://images.example.test/rounds/Real.png",
      alt: "real image",
    },
    fake: {
      url: "https://images.example.test/rounds/Fake.png",
      alt: "Illustrated scene",
    },
  });
});

test("rejects missing or repeated labels and ignores links outside the pair", async () => {
  await assert.rejects(
    () => extractGamesPair(readFixture("incomplete-pair.html")),
    { code: "MISSING_LABEL" },
  );
  await assert.rejects(
    () => extractGamesPair(readFixture("ambiguous-pair.html")),
    { code: "REPEATED_LABEL" },
  );
});

test("writes both validated image assets together and preserves safe extensions", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const fetchedUrls = [];

  const assets = await writeAssetPair({
    dateId: "20260730",
    pair: {
      real: { url: "https://images.example.test/real.jpeg", alt: "Real" },
      fake: { url: "https://images.example.test/fake.png", alt: "Fake" },
    },
    assetsDirectory: directory,
    fetchImplementation: async (url) => {
      fetchedUrls.push(url);
      return imageResponse(
        url.includes("real") ? "real" : "fake",
        url.includes("real") ? "image/jpeg" : "image/png",
      );
    },
  });

  assert.deepEqual(assets, {
    real: "20260730-real.jpeg",
    fake: "20260730-fake.png",
  });
  assert.deepEqual(fetchedUrls, [
    "https://images.example.test/real.jpeg",
    "https://images.example.test/fake.png",
  ]);
  assert.equal(
    await readFile(path.join(directory, assets.real), "utf8"),
    "real",
  );
  assert.equal(
    await readFile(path.join(directory, assets.fake), "utf8"),
    "fake",
  );
});

test("does not publish an asset pair when an image response is invalid or a date exists", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const pair = {
    real: { url: "https://images.example.test/real.jpg", alt: "Real" },
    fake: { url: "https://images.example.test/fake.png", alt: "Fake" },
  };

  await assert.rejects(
    () =>
      writeAssetPair({
        dateId: "20260730",
        pair,
        assetsDirectory: directory,
        fetchImplementation: async () =>
          new Response("not found", { status: 404 }),
      }),
    { code: "INVALID_IMAGE_RESPONSE" },
  );
  await writeAssetPair({
    dateId: "20260730",
    pair,
    assetsDirectory: directory,
    fetchImplementation: async () => imageResponse("image"),
  });
  await assert.rejects(
    () =>
      writeAssetPair({
        dateId: "20260730",
        pair,
        assetsDirectory: directory,
        fetchImplementation: async () => imageResponse("image"),
      }),
    { code: "DUPLICATE_DATE" },
  );
});

test("merges a local round atomically with explicit realChoiceId and exact replacement", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  const manifestPath = path.join(directory, "rounds.json");
  t.after(() => rm(directory, { recursive: true, force: true }));
  const round = {
    id: "20260730",
    prompt: "Which image is real?",
    choices: [
      {
        id: "real",
        label: "Image A",
        imageSrc: "./assets/rounds/20260730-real.jpg",
        alt: "Real",
      },
      {
        id: "fake",
        label: "Image B",
        imageSrc: "./assets/rounds/20260730-fake.png",
        alt: "Fake",
      },
    ],
    realChoiceId: "real",
    provenance: {
      issue: { date: "2026-07-30", location: "https://example.test/issue" },
    },
  };

  assert.deepEqual(mergeRound([], round), [round]);
  await writeManifestRound({ manifestPath, round });
  await assert.rejects(() => writeManifestRound({ manifestPath, round }), {
    code: "DUPLICATE_DATE",
  });
  await writeManifestRound({
    manifestPath,
    round: { ...round, prompt: "Updated prompt" },
    replaceDateId: "20260730",
  });
  assert.equal(
    JSON.parse(await readFile(manifestPath, "utf8"))[0].prompt,
    "Updated prompt",
  );
});

test("the CLI collects a qualifying issue and reports duplicates without following ignored links", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const issueUrl = "https://www.thedeepview.com/newsletter/july-30-2026";
  const requests = [];
  const fetchImplementation = async (url) => {
    requests.push(url);
    if (url === issueUrl)
      return new Response(await readFixture("valid-pair.html"));
    return imageResponse(
      "image",
      url.endsWith(".png") ? "image/png" : "image/jpeg",
    );
  };

  const first = await runCollector({
    issueUrl,
    rootDirectory: directory,
    fetchImplementation,
  });
  const second = await runCollector({
    issueUrl,
    rootDirectory: directory,
    fetchImplementation,
  });

  assert.equal(first.outcomes[0].status, "created");
  assert.equal(second.outcomes[0].status, "duplicate");
  assert.equal(
    requests.some((url) => /poll|comment|original|ai-image/.test(url)),
    false,
  );
});

test("the CLI rebuilds a missing manifest from a complete existing asset pair", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const issueUrl = "https://www.thedeepview.com/newsletter/july-30-2026";
  const assetsDirectory = path.join(directory, "assets", "rounds");
  await mkdir(assetsDirectory, { recursive: true });
  await Promise.all([
    writeFile(path.join(assetsDirectory, "20260730-real.jpg"), "real"),
    writeFile(path.join(assetsDirectory, "20260730-fake.png"), "fake"),
  ]);
  const requestedUrls = [];

  const report = await runCollector({
    issueUrl,
    rootDirectory: directory,
    fetchImplementation: async (url) => {
      requestedUrls.push(url);
      return new Response(await readFixture("valid-pair.html"));
    },
  });

  assert.equal(report.outcomes[0].status, "created");
  assert.deepEqual(requestedUrls, [issueUrl]);
  assert.equal(
    JSON.parse(
      await readFile(path.join(directory, "data", "rounds.json"), "utf8"),
    )[0].id,
    "20260730",
  );
});

test("archive collection persists discovered issues and processes only new entries", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const firstIssue = "https://www.thedeepview.com/newsletter/first";
  const secondIssue = "https://www.thedeepview.com/newsletter/second";
  const entries = [
    { date: "2026-07-30", issueUrl: firstIssue },
    { date: "2026-07-29", issueUrl: secondIssue },
  ];
  const fetchImplementation = async (url) => {
    if (url === firstIssue || url === secondIssue) {
      return new Response(await readFixture("valid-pair.html"));
    }
    return imageResponse(
      "image",
      url.endsWith(".png") ? "image/png" : "image/jpeg",
    );
  };

  const options = {
    rootDirectory: directory,
    discoverEntries: async () => entries,
    fetchImplementation,
  };
  const first = await runArchiveCollector(options);
  const second = await runArchiveCollector(options);
  const index = await readIssueIndex(
    path.join(directory, "data", "newsletter-issues.json"),
  );

  assert.equal(
    first.outcomes.filter((outcome) => outcome.status === "created").length,
    2,
  );
  assert.deepEqual(second.outcomes, []);
  assert.deepEqual(index.issues, {
    [firstIssue]: { date: "2026-07-30" },
    [secondIssue]: { date: "2026-07-29" },
  });
});

test("archive collection reports discovery and issue progress", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const issueUrl = "https://www.thedeepview.com/newsletter/progress";
  const progress = [];

  await runArchiveCollector({
    rootDirectory: directory,
    discoverEntries: async () => [{ date: "2026-07-30", issueUrl }],
    fetchImplementation: async (url) => {
      if (url === issueUrl)
        return new Response(await readFixture("valid-pair.html"));
      return imageResponse(
        "image",
        url.endsWith(".png") ? "image/png" : "image/jpeg",
      );
    },
    onProgress: (event) => progress.push(event),
  });

  assert.deepEqual(
    progress.map((event) => event.type),
    ["archive-start", "archive-complete", "issue-complete"],
  );
  assert.equal(progress[1].pendingCount, 1);
  assert.equal(progress[2].outcome.status, "created");
});

test("archive collection forwards the maximum number of articles to discovery", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  let discoveryOptions;

  await runArchiveCollector({
    rootDirectory: directory,
    maximumArticles: 50,
    discoverEntries: async (_, options) => {
      discoveryOptions = options;
      return [];
    },
  });

  assert.equal(discoveryOptions.maximumArticles, 50);
});

test("issue-index collection processes the supplied entries within its limit", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const firstIssue = "https://www.thedeepview.com/newsletter/first";
  const secondIssue = "https://www.thedeepview.com/newsletter/second";
  await mkdir(path.join(directory, "data"), { recursive: true });
  await writeFile(
    path.join(directory, "data", "newsletter-issues.json"),
    JSON.stringify({
      issues: {
        [firstIssue]: { date: "2026-07-30" },
        [secondIssue]: { date: "2026-07-29" },
      },
    }),
  );
  const requestedIssues = [];

  const report = await runIssueIndexCollector({
    rootDirectory: directory,
    maximumArticles: 1,
    fetchImplementation: async (url) => {
      if (url === firstIssue || url === secondIssue) {
        requestedIssues.push(url);
        return new Response(await readFixture("valid-pair.html"));
      }
      return imageResponse(
        "image",
        url.endsWith(".png") ? "image/png" : "image/jpeg",
      );
    },
  });

  assert.deepEqual(requestedIssues, [firstIssue]);
  assert.equal(report.outcomes[0].status, "created");
});

test("archive collection retries issues that failed in an earlier extraction", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "reality-guesser-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const issueUrl = "https://www.thedeepview.com/newsletter/retry";
  let attemptCount = 0;

  const options = {
    rootDirectory: directory,
    discoverEntries: async () => [{ date: "2026-07-30", issueUrl }],
    fetchImplementation: async (url) => {
      if (url === issueUrl) {
        attemptCount += 1;
        if (attemptCount === 1)
          return new Response("Unavailable", { status: 503 });
        return new Response(await readFixture("valid-pair.html"));
      }
      return imageResponse(
        "image",
        url.endsWith(".png") ? "image/png" : "image/jpeg",
      );
    },
  };

  const first = await runArchiveCollector(options);
  const indexAfterFailure = await readIssueIndex(
    path.join(directory, "data", "newsletter-issues.json"),
  );
  const second = await runArchiveCollector(options);

  assert.equal(first.outcomes[0].status, "failed");
  assert.deepEqual(indexAfterFailure.issues, {});
  assert.equal(second.outcomes[0].status, "created");
  assert.equal(attemptCount, 2);
});
