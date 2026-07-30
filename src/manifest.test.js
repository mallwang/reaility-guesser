import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateManifest } from "./manifest.js";

const validRound = {
  id: "forest",
  prompt: "Which forest photograph is real?",
  choices: [
    {
      id: "canopy",
      label: "Canopy",
      imageSrc: "../assets/examples/forest-canopy.jpg",
      alt: "Sunlight through a forest canopy",
    },
    {
      id: "path",
      label: "Path",
      imageSrc: "../assets/examples/forest-path.jpg",
      alt: "A forest path between trees",
    },
  ],
  realChoiceId: "canopy",
};

test("keeps a valid round unchanged", () => {
  const result = validateManifest([validRound]);

  assert.deepEqual(result.rounds, [validRound]);
  assert.deepEqual(result.errors, []);
});

test("discards structurally invalid records", () => {
  const result = validateManifest([{ ...validRound, prompt: "" }, validRound]);

  assert.deepEqual(result.rounds, [validRound]);
  assert.equal(result.errors.length, 1);
});

test("discards duplicate round identifiers", () => {
  const result = validateManifest([
    validRound,
    { ...validRound, prompt: "Another prompt" },
  ]);

  assert.deepEqual(result.rounds, [validRound]);
  assert.equal(result.errors.length, 1);
});

test("discards a round with duplicate choice identifiers", () => {
  const result = validateManifest([
    {
      ...validRound,
      choices: [
        validRound.choices[0],
        { ...validRound.choices[1], id: "canopy" },
      ],
    },
  ]);

  assert.deepEqual(result.rounds, []);
  assert.equal(result.errors.length, 1);
});

test("discards a round with an ambiguous answer", () => {
  const result = validateManifest([{ ...validRound, realChoiceId: "missing" }]);

  assert.deepEqual(result.rounds, []);
  assert.equal(result.errors.length, 1);
});

test("discards non-local image paths", () => {
  const result = validateManifest([
    {
      ...validRound,
      choices: [
        {
          ...validRound.choices[0],
          imageSrc: "https://example.com/forest.jpg",
        },
        validRound.choices[1],
      ],
    },
  ]);

  assert.deepEqual(result.rounds, []);
  assert.equal(result.errors.length, 1);
});

test("keeps valid same-issue provenance", () => {
  const round = {
    ...validRound,
    provenance: {
      issue: {
        date: "2026-07-01",
        location: "https://example.com/issues/first",
      },
    },
  };

  const result = validateManifest([round]);

  assert.deepEqual(result.rounds, [round]);
  assert.deepEqual(result.errors, []);
});

test("discards invalid optional newsletter metadata", () => {
  const invalidProvenance = {
    ...validRound,
    provenance: {
      issue: { date: "2026-02-30", location: "https://example.com/issue" },
    },
  };
  const invalidLocation = {
    ...validRound,
    provenance: {
      issue: { date: "2026-07-03", location: "http://example.com/issue" },
    },
  };

  const result = validateManifest([invalidProvenance, invalidLocation]);

  assert.deepEqual(result.rounds, []);
  assert.equal(result.errors.length, 2);
});

test("accepts a stable archive identifier as issue location", () => {
  const round = {
    ...validRound,
    provenance: {
      issue: { date: "2026-07-03", location: "deep-view-20260703" },
    },
  };

  const result = validateManifest([round]);

  assert.deepEqual(result.rounds, [round]);
  assert.deepEqual(result.errors, []);
});

test("validates at least two bundled two-choice rounds", async () => {
  const manifest = JSON.parse(
    await readFile(new URL("../data/rounds.json", import.meta.url), "utf8"),
  );
  const result = validateManifest(manifest);

  assert.equal(result.errors.length, 0);
  assert.ok(result.rounds.length >= 2);
  assert.ok(result.rounds.every((round) => round.choices.length === 2));
});
