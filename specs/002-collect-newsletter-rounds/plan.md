# Implementation Plan: Collect Newsletter Rounds

**Branch**: `002-collect-newsletter-rounds` | **Date**: 2026-07-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from [spec.md](spec.md)

## Summary

Add a local, curator-operated Node.js command that collects clearly identifiable
two-image Games pairs from The Deep View newsletter archive, downloads their
images into version-controlled assets, verifies the answer against the next
available issue, and atomically updates the playable round manifest. The command
uses native Node APIs for network and file work and a server-side HTML parser
behind an extraction module. It produces a structured report for created,
skipped, unresolved, duplicate, and failed issues. Player-facing rounds remain
fully local; optional curated reactions and source provenance are bundled in the
manifest and shown only after an answer is revealed.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js >=22 for curation, build,
and tests; current desktop and mobile browsers for play

**Primary Dependencies**: Browser platform APIs for play; Node.js native `fetch`,
`fs/promises`, and `URL` for collection; Cheerio for bounded server-side newsletter
HTML extraction; `serve` invoked through `npx` for local static hosting

**Storage**: Version-controlled `data/rounds.json`, locally bundled
`assets/rounds/` files, and optional local collection reports; in-memory browser
session state only

**Testing**: Node.js built-in test runner (`node --test`) with fixture-based
extraction tests, collector tests using mocked fetch/filesystem seams, manifest
validation tests, game-state tests, and manual static-server browser validation

**Target Platform**: Curator development machine with Node.js 22+ and network
access to public newsletter pages; static-file hosting and offline-capable browser
play after build

**Project Type**: Static web application with a local Node.js content-collection CLI

**Performance Goals**: Process a representative set of 10 qualifying issues in
one curator session; first valid game round remains selectable and revealable
within 10 seconds of page load

**Constraints**: No player-time network access, backend, credentials, remote
persistence, or environment configuration; only a pair with exactly two local
images and one unambiguous verified answer reaches the playable manifest; collectors
must preserve original image extensions when safely available and avoid silent
replacement

**Scale/Scope**: One local CLI, one source-specific extraction boundary, a
version-controlled manifest and assets collection, optional maximum-five reactions
per round, and reveal-only UI enhancement

## Constitution Check

_GATE: Pass before Phase 0 research. Re-checked after Phase 1 design._

| Principle                   | Plan response                                                                                                                                                                            | Status |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Static-Only Play            | The CLI may access public pages only during curator collection; it writes local assets and manifest records. The browser reads only bundled files and never requests newsletter content. | Pass   |
| Simple Game Loop            | `realChoiceId` remains the single scoring authority. Reactions are rendered only in the existing revealed state and do not alter selection, score, or progression.                       | Pass   |
| Hosting Parity              | The existing build copies `data/` and `assets/` unchanged. New asset paths remain relative and are verified through the same local server/static-host flow.                              | Pass   |
| Content-Behavior Separation | Newsletter-specific fetching, parsing, and report handling live in collection scripts. The player consumes validated manifest records without archive-specific logic.                    | Pass   |
| Local-Only Player Data      | Curation is a local, curator-run process; player choices, score, and reactions remain in the browser session with no data transmission or remote persistence.                            | Pass   |

No constitution violations or exceptions are required. Post-design review confirms
the collection boundary, manifest contract, and validation guide preserve every
principle.

## Project Structure

### Documentation (this feature)

```text
specs/002-collect-newsletter-rounds/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
assets/
├── examples/                   # Existing bundled sample pairs
└── rounds/                     # Newsletter images named YYYYMMDD-a|b.ext
data/
└── rounds.json                 # Playable, resolved bundled rounds
scripts/
├── build.js                    # Static artifact build
├── collect-newsletter-rounds.js # Curator CLI entry point
└── collector/
    ├── archive.js              # Archive issue discovery and ordering
    ├── assets.js               # Validated, atomic image writes
    ├── extract.js              # Source-specific bounded HTML extraction
    ├── manifest.js             # Manifest preflight and atomic merge
    ├── report.js               # Structured collection outcome reporting
    └── source-config.js        # Selectors and wording patterns
src/
├── app.js                      # Reveal-only reaction rendering
├── game.js                     # Existing pure session transitions
├── manifest.js                 # Playable round and optional metadata validation
├── *.test.js                   # Browser-independent manifest/game tests
└── collector.test.js           # Extraction and collection tests with fixtures
```

**Structure Decision**: Preserve the single static application and put all
newsletter-specific logic under `scripts/collector/`. This keeps remote curation
out of `src/`, while `src/manifest.js` defines the only contract the offline player
needs to consume.

## Complexity Tracking

No constitution violations requiring justification.
