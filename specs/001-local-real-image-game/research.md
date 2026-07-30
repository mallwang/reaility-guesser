# Research: Local Real-Image Game

## Static application architecture

**Decision**: Build the application with plain HTML, CSS, and browser ES modules.

**Rationale**: The feature has one client-side flow and no remote service. Browser
platform APIs avoid a build pipeline, runtime dependency, or host-specific
configuration while keeping the deployed file set identical for local and static
hosting.

**Alternatives considered**: A framework-based single-page application was not
selected because it adds build tooling and generated deployment output without
solving a requirement in the initial scope.

## Manifest format and validation

**Decision**: Store rounds in `data/rounds.json`; each entry has a stable ID, two
choice records, and a `realChoiceId` that matches exactly one choice ID. Validate
the entire manifest on load and retain only complete, unambiguous rounds.

**Rationale**: JSON is easy for a curator to modify and does not embed content in
gameplay code. Validation prevents malformed entries from becoming playable and
enables a clear unavailable-content state when no valid rounds remain.

**Alternatives considered**: Hard-coded JavaScript data violates content-behavior
separation. One file per round increases asset-management overhead without a
benefit for two-choice static content.

## Asset and hosting paths

**Decision**: Reference images with paths relative to `src/index.html` and fetch
the manifest with a relative URL. Serve the application through an HTTP static-file
server; do not support opening the HTML document directly from `file://`.

**Rationale**: Relative paths continue to resolve when the same files are deployed
under a static host subpath. HTTP serving enables browser `fetch` consistently.

**Alternatives considered**: Absolute root paths would break subpath deployments.
Remote image URLs and remote manifests violate Static-Only Play.

## Game-state model

**Decision**: Represent the session as `{ rounds, roundIndex, selectionId, phase,
score }`, where `phase` is `choosing`, `revealed`, `complete`, or `unavailable`.
Apply score changes only in the `choose` transition and reject later choices during
the revealed phase.

**Rationale**: Explicit phases make immutable revealed answers and the final-screen
boundary easy to reason about and test. In-memory state naturally resets on page
reload and is never transmitted or persisted.

**Alternatives considered**: DOM-derived state risks score changes from repeated
events. Local storage would exceed the local-session-only requirement without
providing a required user benefit.

## Testing strategy

**Decision**: Use `node --test` for pure manifest validation and game-state
transitions, plus documented manual browser scenarios for image decoding and static
hosting parity.

**Rationale**: The test runner already exists in `package.json`; extracting pure
logic keeps critical scoring and progression behavior deterministic. Image-display
and hosting behavior require a real browser and served files.

**Alternatives considered**: Adding an end-to-end test framework is deferred; it
would add setup and dependencies beyond the initial small static project.
