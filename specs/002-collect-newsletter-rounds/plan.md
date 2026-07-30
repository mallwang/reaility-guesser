# Implementation Plan: Collect Newsletter Rounds

**Branch**: `002-collect-newsletter-rounds` | **Date**: 2026-07-30 | **Spec**: [spec.md](spec.md)

## Summary

Add a local, curator-operated Node.js command that reads dated issue links from
The Deep View newsletter archive, extracts the same-issue `Real.png` and
`Fake.png` Games images, downloads them into version-controlled assets, and
atomically updates the playable round manifest. The command ignores login-gated
poll links, reader comments, and external image links. It reports created,
skipped, duplicate, and failed issues. Player-facing rounds remain fully local.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js >=22 for curation, build,
and tests; current desktop and mobile browsers for play

**Primary Dependencies**: Browser platform APIs for play; Node.js native `fetch`,
`fs/promises`, and `URL` for collection; Cheerio for bounded server-side newsletter
HTML extraction; `serve` invoked through `npx` for local static hosting

**Storage**: Version-controlled `data/rounds.json`, locally bundled
`assets/rounds/` files, and optional local collection reports; in-memory browser
session state only

**Testing**: Node's built-in test runner with fixture-based archive and extraction
tests, collector tests using mocked fetch/filesystem seams, manifest validation,
game-state tests, and manual static-server browser validation

**Target Platform**: Curator development machine with Node.js 22+ and network
access to public newsletter pages; static-file hosting and offline-capable browser
play after build

**Project Type**: Static web application with a local Node.js content-collection CLI

**Performance Goals**: Process a representative set of 10 qualifying issues in
one curator session; first valid game round remains selectable and revealable
within 10 seconds of page load

**Constraints**: No player-time network access, backend, credentials, remote
persistence, or environment configuration; only a same-issue pair with exactly
one `Real.png` and one `Fake.png` label reaches the playable manifest; collectors
preserve original image extensions when safely available and avoid silent
replacement

**Scale/Scope**: One local CLI, one source-specific extraction boundary, and a
version-controlled manifest and assets collection. Polls, reader comments, and
external source links are not collected.

## Constitution Check

| Principle                   | Plan response                                                                                               | Status |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- | ------ |
| Static-Only Play            | The CLI accesses public pages only during curation, while the browser reads only bundled files.             | Pass   |
| Simple Game Loop            | `realChoiceId` remains the single scoring authority; collection does not change player behavior.            | Pass   |
| Hosting Parity              | The build copies `data/` and `assets/` unchanged, so new asset paths remain relative.                       | Pass   |
| Content-Behavior Separation | Newsletter fetching and parsing live in collection scripts; the player consumes validated manifest records. | Pass   |
| Local-Only Player Data      | Curation is local and player choices/scores remain in the browser session.                                  | Pass   |

No constitution violations or exceptions are required.

## Project Structure

```text
assets/
├── examples/                    # Existing bundled sample pairs
└── rounds/                      # Newsletter images: YYYYMMDD-real|fake.ext
data/
└── rounds.json                  # Playable local newsletter rounds
scripts/
├── build.js                     # Static artifact build
├── collect-newsletter-rounds.js # Curator CLI entry point
└── collector/
    ├── archive.js               # Archive entry discovery and date extraction
    ├── assets.js                # Validated, atomic image writes
    ├── extract.js               # Bounded Real/Fake Games extraction
    ├── manifest.js              # Manifest preflight and atomic merge
    ├── report.js                # Structured outcome reporting
    └── source-config.js         # Source-specific selectors and label rules
src/
├── game.js                      # Existing pure session transitions
├── manifest.js                  # Playable round validation
└── *.test.js                    # Browser-independent tests
```

**Structure Decision**: Preserve the single static application and put all
newsletter-specific logic under `scripts/collector/`. This keeps remote curation
out of `src/`, while `src/manifest.js` defines the only contract the offline player
needs to consume.
