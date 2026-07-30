import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { discoverArchiveEntries } from "../scripts/collector/archive.js";
import { writeAssetPair } from "../scripts/collector/assets.js";
import { extractGamesPair } from "../scripts/collector/extract.js";
import {
  mergeRound,
  writeManifestRound,
} from "../scripts/collector/manifest.js";
import { runCollector } from "../scripts/collect-newsletter-rounds.js";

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
      issueUrl: "https://www.thedeepview.com/newsletter/july-30-2026",
    },
    {
      date: "2026-07-23",
      issueUrl: "https://www.thedeepview.com/newsletter/july-23-2026",
    },
  ]);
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
