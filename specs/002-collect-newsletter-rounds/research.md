# Research: Collect Newsletter Rounds

## Collector Runtime

**Decision**: Implement a local Node.js 22+ CLI using native `fetch`, `URL`, and
`fs/promises`; add Cheerio as the only collection-time dependency for HTML
extraction.

**Rationale**: Native APIs provide requests, redirects, binary image downloads,
and atomic filesystem operations without exposing remote behavior to the player.
Cheerio provides reliable bounded traversal of server-rendered newsletter HTML
without requiring a browser runtime.

**Alternatives considered**:

- HTML regular expressions: rejected because nested markup and unrelated images
  make the extractor too fragile.
- Browser automation: rejected because observed archive and issue content is
  server-rendered and browser automation would add unnecessary runtime cost.

## Archive and Pair Extraction

**Decision**: Discover selected issues through the archive's dated newsletter
links. Within a selected server-rendered issue, bound extraction to the `GAMES`
section and accept exactly one source image labelled `Real.png` and exactly one
source image labelled `Fake.png`.

**Rationale**: The live archive exposes a displayed publication date and direct
link for each issue. Live issue HTML contains the game prompt, login-gated poll
links, and Beehiiv CDN images whose labels identify the real and fake image. The
labels resolve the answer in the same issue without inference or a later newsletter.

**Alternatives considered**:

- Infer the answer from poll links: rejected because both links are login-gated
  and irrelevant to image classification.
- Inspect a next issue for an answer: rejected because `Real.png` and `Fake.png`
  provide direct same-issue answer evidence.
- Follow original-image or AI-image links: rejected because they are unnecessary
  to download displayed game images or determine the answer.
- Choose the first two images in a section: rejected because it silently accepts
  decorative or editorial content.

## Durable Writes and Repeat Runs

**Decision**: Preflight date, generated ID, and target asset names before writing.
Download both images to a temporary location, validate image responses, rename
them atomically, then atomically replace the manifest. Report every issue outcome
as structured JSON; duplicates make no changes unless `--replace YYYYMMDD` is
specified.

**Rationale**: The manifest must never reference a partial asset pair. Exact
replacement targeting and status codes make re-runs idempotent and reviewable.

**Alternatives considered**:

- Broad `--force`: rejected because it makes accidental replacement too easy.
- A collector database: rejected because local assets and manifest are the
  publishable source of truth, while reports provide operational history.

## Static Delivery

**Decision**: Keep all collected files under existing `assets/` and `data/`
directories, which the build already copies to `dist/`. Browser code uses only
local relative asset paths and manifest data.

**Rationale**: This preserves unchanged static-host deployment and offline play.
