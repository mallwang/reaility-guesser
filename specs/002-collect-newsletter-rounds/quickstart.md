# Quickstart: Collect Newsletter Rounds

## Prerequisites

- Node.js 22 or later and npm 10 or later.
- Network access for the curator to retrieve public newsletter pages.
- Permission to collect and bundle the selected source material.
- A reviewed archive issue whose Games content has one `Real.png` image and one
  `Fake.png` image.

## Validate the Collector

1. Install project dependencies:

   ```bash
   npm install
   ```

2. Run the automated test suite:

   ```bash
   npm test
   ```

   Expected: manifest, game-state, archive, extractor, asset, and collector tests
   pass. Fixtures cover valid labelled pairs, missing or repeated labels,
   duplicates, and failed downloads.

3. Collect one reviewed issue:

   ```bash
   node scripts/collect-newsletter-rounds.js --issue-url "https://www.thedeepview.com/newsletter/example-issue"
   ```

   Expected: structured JSON reports `created`, images appear under
   `assets/rounds/` as `YYYYMMDD-real.ext` and `YYYYMMDD-fake.ext`, and one round
   with explicit `realChoiceId: "real"` is appended to `data/rounds.json`
   according to the [manifest contract](contracts/round-manifest.md). Poll links,
   reader comments, and external source links are not followed.

4. Repeat the same command without replacement.

   Expected: structured JSON reports `duplicate`; neither assets nor manifest
   content are replaced.

5. Run the command for an issue with missing or repeated `Real.png`/`Fake.png`
   labels.

   Expected: the report gives a specific skipped reason; no partial assets or
   playable record are created.

## Validate Player Behavior

1. Build and serve the static artifact:

   ```bash
   npm start
   ```

2. Open the URL printed by `serve` and play a collected round.

   Expected: both locally bundled images display, selecting one reveals the
   correct answer, and score/progression behave as before.

3. Build the deployable output:

   ```bash
   npm run build
   ```

   Deploy `dist/` unchanged to a static host, repeat the browser flow, then
   disconnect from the source network and reload the deployed/local artifact.
   Expected: collected rounds remain playable without newsletter access,
   credentials, or configuration.
