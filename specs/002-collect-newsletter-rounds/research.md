# Research: Collect Newsletter Rounds

## Collector Runtime

**Decision**: Implement a local Node.js 22+ CLI using native `fetch`, `URL`, and
`fs/promises`; add Cheerio as the only collection-time dependency for HTML
extraction.

**Rationale**: Native APIs provide requests, redirects, binary image downloads,
and atomic filesystem operations without exposing remote behavior to the player.
Cheerio provides reliable section-bounded traversal of static newsletter HTML,
including common lazy-image attributes, without requiring a browser runtime.

**Alternatives considered**:

- HTML regular expressions: rejected because headings, lazy-loaded media, and
  nested markup make the extractor too fragile.
- Browser automation: deferred because it adds a substantial runtime and install
  cost. It may become a fallback only if the verified archive requires client-side
  rendering.

## Issue and Pair Extraction

**Decision**: Accept explicit issue URLs and optional archive discovery. Normalize
the `Games` heading, extract only within that heading's section, and create a
candidate only when exactly two intended game images can be identified.

**Rationale**: Explicit URLs make collection repeatable while archive ordering can
locate the next available resolution issue. Restricting extraction to a bounded
section and rejecting zero, one, or more than two candidate images prevents
decorative media from becoming a game pair.

**Alternatives considered**:

- Inferring URL routes or publication dates from URL text: rejected because site
  routes and date formats can change.
- Choosing the first two images from a section: rejected because it silently
  accepts ambiguous editorial content.

## Answer and Reaction Curation

**Decision**: Retain `realChoiceId` as the answer authority. Record the resolving
issue as provenance only after an unambiguous result maps to `a` or `b`. Treat
reader reactions as optional, curator-reviewed manifest entries with a maximum of
five per round.

**Rationale**: A second answer field would duplicate existing game semantics and
create mismatch risk. Conservative resolution avoids inferred answers. Manual
reaction approval is necessary to exclude private, sensitive, or unsuitable text.

**Alternatives considered**:

- Include unresolved pairs in the playable manifest: rejected because it risks
  rendering a round without a verified answer.
- Automatically publish extracted comments: rejected because source availability
  is not sufficient editorial approval.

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
- A collector database: rejected for the initial scope; local assets and manifest
  are the publishable source of truth, while reports provide operational history.

## Static Delivery

**Decision**: Keep all collected files under existing `assets/` and `data/`
directories, which the build already copies to `dist/`. Browser code must use
only local relative asset paths and manifest data.

**Rationale**: This preserves unchanged static-host deployment and offline play
after a build, including provenance and reactions.

**Alternatives considered**:

- Loading newsletter pages on reveal: rejected because it violates static-only
  play, hosting parity, and offline requirements.
