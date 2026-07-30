# Quickstart: Collect Newsletter Rounds

## Prerequisites

- Node.js 22 or later and npm 10 or later.
- Network access for the curator to retrieve publicly accessible newsletter pages.
- Permission to collect and bundle the selected source material.
- A reviewed issue URL containing a complete Games pair and an accessible next
  available issue for answer verification.

## Validate the Collector

1. Install project dependencies after the collector dependency is added:

   ```bash
   npm install
   ```

2. Run the automated test suite:

   ```bash
   npm test
   ```

   Expected: manifest, game-state, extractor, and collector tests pass. Fixtures
   cover valid, incomplete, ambiguous, unresolved, duplicate, and failed issues.

3. Collect one reviewed issue:

   ```bash
   node scripts/collect-newsletter-rounds.js --issue-url "https://example.com/issue"
   ```

   Expected: structured JSON reports `created`, two images appear under
   `assets/rounds/` using the issue date with `-a` and `-b` suffixes, and one
   resolved record is appended to `data/rounds.json` according to the
   [manifest contract](contracts/round-manifest.md).

4. Repeat the same command without replacement:

   Expected: structured JSON reports `duplicate`; neither assets nor manifest
   content are replaced.

5. Run the same command for an incomplete or unclear issue:

   Expected: the report gives a specific status such as `incomplete-pair`,
   `ambiguous-images`, or `unresolved`; no partial assets or playable record
   are created.

## Validate Player Behavior

1. Build and serve the static artifact:

   ```bash
   npm start
   ```

2. Open the URL printed by `serve` and play a collected round.

   Expected: both locally bundled images display, selecting one reveals the
   correct answer, and score/progression behave as before. When the round has
   approved reactions, they appear after reveal only. A round with no reactions
   has no empty reactions section.

3. Build the deployable output:

   ```bash
   npm run build
   ```

   Deploy `dist/` unchanged to a static host, repeat the browser flow, then
   disconnect from the source network and reload the deployed/local artifact.
   Expected: already bundled collected rounds remain playable without newsletter
   access, credentials, or configuration.
