# ReAIity Guesser

A small static web game: choose which image in each pair is real, reveal the result, and earn one point for each correct answer. It includes playable example pairs now; curated image pairs can replace them later without changing the game logic.

The game runs through a local static-file server or unchanged on a static website host. It requires no backend service, database, account, credentials, or environment variables.

## Requirements

- Node.js 22 or later
- npm 10 or later

## Commands

Run the automated manifest and game-state tests:

```bash
npm test
```

Start a local static server:

```bash
npm start
```

This rebuilds `dist/` and serves it. Open the URL printed by `serve` and play both rounds. Choose an image, confirm the
answer is revealed and the real image is marked, then use the next-round control
until the final score appears. Do not open `dist/index.html` through `file://`:
the local manifest is intentionally loaded over HTTP.

## Content and Hosting

Build the deployable artifact with:

```bash
npm run build
```

Copy or deploy the resulting `dist/` directory as-is. It contains the root
`index.html`, JavaScript modules, `data/rounds.json`, and all bundled image
assets. Round text, image paths, choice labels, and correct answers live in
`data/rounds.json`; a curator can replace or extend assets without changing the
game loop.

To validate static-host parity, deploy the repository unchanged to any static
file host and repeat the local browser flow. No environment variables, backend,
account, or host-specific rewrites are required.

The app shows an unavailable-content message if the manifest has no valid rounds
or if an image fails to load.

## Collect Newsletter Rounds

Curators can add a reviewed The Deep View issue without adding any player-time
network behavior. The issue's `GAMES` section must contain exactly one image
followed by `Real.png` and exactly one image followed by `Fake.png`. The
collector ignores poll, comment, original-image, and AI-image links.

```bash
node scripts/collect-newsletter-rounds.js \
	--issue-url "https://www.thedeepview.com/newsletter/july-30-2026"
```

The command writes local files under `assets/rounds/` and appends a local,
provenance-tagged record to `data/rounds.json`. It preserves a safe image
extension, sets `realChoiceId` explicitly to `real`, and prints a JSON report
with `created`, `skipped`, `duplicate`, or `failed` outcomes.

Running the same issue again makes no changes and reports `duplicate`. To
replace an existing round, specify its exact date ID deliberately:

```bash
node scripts/collect-newsletter-rounds.js \
	--issue-url "https://www.thedeepview.com/newsletter/july-30-2026" \
	--replace 20260730
```

Missing or repeated labels, invalid image responses, and non-matching
replacement IDs do not publish a playable round. Review the resulting manifest
and assets before committing them.

## Tests

```bash
npm test
```

## Intended Layout

```text
assets/examples/    Bundled example image pairs
data/rounds.json    Version-controlled playable rounds
dist/               Generated static hosting artifact
scripts/build.js    Distribution build command
scripts/collector/  Local newsletter collection modules
scripts/fixtures/   Deterministic newsletter extraction fixtures
src/                Static HTML, CSS, and JavaScript
```
