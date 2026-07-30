# Implementation Plan: Local Real-Image Game

**Branch**: `001-local-real-image-game` | **Date**: 2026-07-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from [spec.md](spec.md)

## Summary

Build a small, static, single-player image guessing game. The browser loads a
version-controlled local JSON manifest, validates it into playable rounds, and
shows each pair in manifest order. ES-module gameplay code owns the select,
reveal, score, advance, empty-state, and completion states; image files and
correct-answer metadata remain in the manifest and `assets/`. The result is
servable without changes through `npm start` or any static website host.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js >=22 for development and tests

**Primary Dependencies**: Browser platform APIs; `serve` invoked through `npx` by
`npm start`; no runtime application dependencies

**Storage**: Version-controlled `data/rounds.json` and locally bundled image
assets; in-memory browser session state only

**Testing**: Node.js built-in test runner (`node --test`) for manifest validation
and state-transition logic; manual browser validation from a local static server

**Target Platform**: Current desktop and mobile browsers served by any static-file
server or static website host

**Project Type**: Static web application

**Performance Goals**: Present the first valid round quickly enough for a player
to select and receive a result within 10 seconds of opening the page (SC-001)

**Constraints**: No backend, credentials, environment configuration, remote data,
remote persistence, accounts, or host-specific rewrites; all paths must remain
relative so unchanged assets work beneath a static-host base path

**Scale/Scope**: Initial content contains at least two bundled rounds, each with
two images; one responsive browser screen with loading, playable, unavailable,
and completion views

## Constitution Check

_GATE: Pass before Phase 0 research. Re-check after Phase 1 design._

| Principle                   | Plan response                                                                                                              | Status |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------ |
| Static-Only Play            | Use only local HTML, CSS, JS, JSON, and image files; use browser APIs and a local static server.                           | Pass   |
| Simple Game Loop            | Model selection, reveal, scoring, next round, and final score as explicit client-side state transitions.                   | Pass   |
| Hosting Parity              | Use relative asset paths and validate the same output under a local static server and an unchanged static host.            | Pass   |
| Content-Behavior Separation | Keep rounds and correct-answer IDs in `data/rounds.json`; gameplay consumes validated data without content-specific rules. | Pass   |
| Local-Only Player Data      | Retain score and selection only in in-memory JavaScript session state.                                                     | Pass   |

No constitution violations or exceptions are required. Research resolves the
manifest schema, load-failure behavior, and static-host path strategy before
implementation.

## Project Structure

### Documentation (this feature)

```text
specs/001-local-real-image-game/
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
└── examples/            # Locally bundled example images
data/
└── rounds.json          # Editable round manifest
src/
├── index.html           # Application shell and semantic controls
├── styles.css           # Responsive states and layout
├── app.js               # DOM orchestration and rendering
├── game.js              # Pure session state transitions
└── manifest.js          # Manifest validation and local data loading

├── game.test.js         # Scoring and progression tests
└── manifest.test.js     # Valid/invalid manifest tests
```

**Structure Decision**: Use a single static web application. The split between
`manifest.js`, `game.js`, and `app.js` keeps content loading, deterministic game
rules, and DOM rendering independently testable without introducing a framework
or backend.

## Complexity Tracking

No constitution violations requiring justification.
