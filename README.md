# ReAIity Guesser

A small static web game: choose which image in each pair is real, reveal the result, and earn one point for each correct answer. It displays an unavailable-content message until a curator provides authorized local image pairs.

The game runs through a local static-file server or unchanged on a static website host. It requires no backend service, database, account, credentials, or environment variables.

## Requirements

- Node.js 22 or later
- npm 10 or later

## Commands

Run the automated manifest and game-state tests:

```bash
npm test
```

Run the final browser validation with Playwright:

```bash
npm run test:e2e
```

This command builds the site, starts a temporary local server, verifies the
revealed layout, and plays through every round to confirm that image pairs do
not repeat. Each run records gitignored screenshots, trace files, and videos
under `test-results/`, and writes a gitignored HTML report under
`playwright-report/`. Inspect the report after a run with:

```bash
npm run test:e2e:report
```

Start a local static server:

```bash
npm start
```

> **First local use:** The repository includes `data/newsletter-issues.json`, a
> registry of issues discovered while scanning the latest 100 newsletter archive
> entries on July 30, 2026. Run the following command before starting the game to
> process up to 100 listed issues and create local `data/rounds.json` and
> `assets/rounds/` files:
>
> ```bash
> npm run extract-newsletter-images -- --from-issue-index --max-articles 100
> ```
>
> Run this command only after you have documented permission or an applicable
> license covering extraction and local storage. The repository intentionally
> contains no newsletter round data or images because they may be subject to The
> Deep View's terms and to third-party copyright. Generated content is gitignored;
> obtain documented permission or an applicable license before publishing or
> redistributing it.

This rebuilds `dist/` and serves it. Open the URL printed by `serve`. With
authorized local rounds available, choose an image, confirm the answer is
revealed and the real image is marked, then use the next-round control until the
final score appears. Do not open `dist/index.html` through `file://`: the local
manifest is intentionally loaded over HTTP.

## Content and Hosting

Build the deployable artifact with:

```bash
npm run build
```

Copy or deploy the resulting `dist/` directory as-is. It contains the root
`index.html` and JavaScript modules, plus locally supplied round data and images
when they are available. Round text, image paths, choice labels, and correct
answers live in `data/rounds.json`; a curator can replace or extend authorized
local assets without changing the game loop.

To validate static-host parity, deploy the repository unchanged to any static
file host and repeat the local browser flow. No environment variables, backend,
account, or host-specific rewrites are required.

The app shows an unavailable-content message if the manifest has no valid rounds
or if an image fails to load.

## Collect Newsletter Rounds

Curators can add reviewed The Deep View issues without adding any player-time
network behavior. Install Chromium for the local Playwright archive browser once
after installing dependencies:

```bash
npx playwright install chromium
```

Run the archive sync command whenever new issues may be available:

```bash
npm run extract-newsletter-images
```

To process the supplied `data/newsletter-issues.json` registry directly instead
of discovering new archive entries, use `--from-issue-index`. Pair it with
`--max-articles 100` to cap the first-run collection at the 100-entry archive
scan used to create the supplied registry:

```bash
npm run extract-newsletter-images -- --from-issue-index --max-articles 100
```

The command scans the 35 newest archive cards by default and only loads further
archive pages when `--max-articles` exceeds that number. For example, to scan
the 100 newest articles:

```bash
npm run extract-newsletter-images -- --max-articles 100
```

It records successfully processed URLs in `data/newsletter-issues.json`, which
is keyed by URL so multiple issues published on the same date remain distinct.
Only unrecorded URLs are extracted on later runs; failed URLs are retried. The
command writes local files under `assets/rounds/`, appends playable records to
`data/rounds.json`, and prints a JSON report with `created`, `skipped`,
`duplicate`, or `failed` outcomes. These generated files are gitignored and must
remain local until their copyright and redistribution rights are documented.

An issue's `GAMES` section must expose exactly one real image and one fake image.
The collector supports both adjacent `Real.png`/`Fake.png` text labels and image
assets named `Real.png`/`Fake.png`, then ignores poll, comment, original-image,
and AI-image links.

To collect one known opaque newsletter URL, provide its displayed archive date.
To replace an existing round, specify its exact date ID deliberately:

```bash
node scripts/collect-newsletter-rounds.js \
	--issue-url "https://www.thedeepview.com/newsletter/example-issue" \
	--issue-date 2026-07-30 \
	--replace 20260730
```

Missing or repeated labels, invalid image responses, and non-matching
replacement IDs do not publish a playable round. Review the resulting manifest
and assets before deploying them locally.

## Tests

```bash
npm test
```

## Intended Layout

```text
assets/rounds/      Gitignored curator-generated image pairs
data/rounds.json    Gitignored curator-generated playable rounds
dist/               Generated static hosting artifact
scripts/build.js    Distribution build command
scripts/collector/  Local newsletter collection modules
scripts/fixtures/   Deterministic newsletter extraction fixtures
src/                Static HTML, CSS, and JavaScript
```

## Legal Notice

This project is not affiliated with The Deep View. Before accessing or scraping
The Deep View pages, review its current [Terms of
Service](https://www.thedeepview.com/terms-of-service). As reviewed on July 30,
2026, those terms grant a limited, revocable license for personal,
non-commercial use and state that users may not use software to copy and store
proprietary materials or publish, distribute, or otherwise exploit those
materials without permission.

Accordingly, accessing public newsletter pages does not by itself grant a right
to scrape them or to download and store extracted images in `assets/rounds/`.
The images may also be owned or licensed by photographers, agencies, or other
third parties. The generated assets and `data/rounds.json` are gitignored and
intentionally excluded from this repository; do not commit, publish, deploy, or
redistribute them unless you have documented permission or another applicable
license from every relevant rights holder. This notice is general information,
not legal advice.
