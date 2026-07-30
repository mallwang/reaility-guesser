# Tasks: Collect Newsletter Rounds

**Input**: Design documents from `/specs/002-collect-newsletter-rounds/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md), [contracts/round-manifest.md](contracts/round-manifest.md)

**Tests**: Automated tests are required by the implementation plan and quickstart. Use Node's built-in test runner with deterministic HTML fixtures and mocked network/filesystem seams.

**Organization**: Tasks are grouped by user story so each increment has a clear delivery boundary. User Story 2 depends on the candidate collection plumbing delivered in User Story 1 because a resolved manifest record cannot exist without the pair it resolves.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the collector-only parser dependency and establish the planned collector folders without changing browser runtime dependencies.

- [ ] T001 Add the Cheerio collection-time dependency and lockfile entry in package.json and package-lock.json
- [ ] T002 [P] Create the collector module layout and deterministic newsletter HTML fixtures in scripts/collector/ and scripts/fixtures/newsletter/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define shared source vocabulary, report records, and manifest metadata validation required by every collection flow.

**⚠️ CRITICAL**: Complete this phase before implementing either collector user story.

- [ ] T003 [P] Define Deep View selectors, normalized Games-heading rules, image attributes, and answer wording patterns in scripts/collector/source-config.js
- [ ] T004 [P] Implement structured created, skipped, unresolved, duplicate, and failed outcome records with JSON serialization in scripts/collector/report.js
- [ ] T005 Extend optional provenance and bounded reaction validation while preserving legacy round compatibility in src/manifest.js
- [ ] T006 [P] Add manifest validation coverage for complete provenance, invalid metadata, and zero-to-five plain-text reactions in src/manifest.test.js

**Checkpoint**: Shared collector rules and the offline manifest contract are ready.

---

## Phase 3: User Story 1 - Collect a Playable Newsletter Round (Priority: P1) 🎯 MVP Foundation

**Goal**: Reliably discover an issue's bounded Games pair and retain its two locally named image assets without accepting incomplete, ambiguous, or duplicate content.

**Independent Test**: With fixture issues, collector components identify exactly one valid two-image Games pair, derive `YYYYMMDD-a.ext` and `YYYYMMDD-b.ext` targets, write both valid images together, and report incomplete, ambiguous, duplicate, and failed cases without writes.

### Tests for User Story 1

- [ ] T007 [P] [US1] Add fixture-based tests for bounded Games extraction, lazy image sources, and zero/one/more-than-two image rejection in src/collector.test.js
- [ ] T008 [P] [US1] Add mocked filesystem and fetch tests for image response validation, atomic pair writes, date collisions, and exact replacement authorization in src/collector.test.js

### Implementation for User Story 1

- [ ] T009 [US1] Implement ordered archive issue retrieval, issue date parsing, and next-available-issue lookup in scripts/collector/archive.js
- [ ] T010 [US1] Implement Cheerio-based Games-section extraction that emits a candidate only for exactly two intended image sources in scripts/collector/extract.js
- [ ] T011 [US1] Implement validated temporary downloads, extension preservation, date collision preflight, and atomic pair commits in scripts/collector/assets.js
- [ ] T012 [US1] Connect archive discovery, bounded pair extraction, asset staging, and structured non-write outcomes through testable seams in scripts/collect-newsletter-rounds.js

**Checkpoint**: A curator can safely collect or explicitly reject a candidate pair; no partial asset pair is published.

---

## Phase 4: User Story 2 - Capture the Verified Answer (Priority: P1)

**Goal**: Resolve a collected candidate only when the next available issue unambiguously identifies one image, then atomically publish its local playable round and traceable provenance.

**Independent Test**: With a pair fixture and a next-issue answer fixture, a run produces one manifest entry with exactly one `realChoiceId`, both source dates and locations, and no entry or assets for unresolved answers.

### Tests for User Story 2

- [ ] T013 [P] [US2] Add collector tests for unambiguous a/b answer mapping, ambiguous or missing answers, and next-available issue provenance in src/collector.test.js
- [ ] T014 [P] [US2] Add collector tests for atomic manifest merging, duplicate IDs, and the exact `--replace YYYYMMDD` override in src/collector.test.js

### Implementation for User Story 2

- [ ] T015 [US2] Extend the source-specific extraction boundary to identify and validate a next-issue answer mapping and resolution evidence in scripts/collector/extract.js
- [ ] T016 [US2] Implement manifest preflight, complete newsletter-round construction, atomic JSON merge, and exact-date replacement in scripts/collector/manifest.js
- [ ] T017 [US2] Complete CLI argument parsing and orchestration for `--issue-url` and `--replace YYYYMMDD`, resolving candidates before committing assets and data/rounds.json in scripts/collect-newsletter-rounds.js
- [ ] T018 [US2] Verify a resolved newsletter record conforms to the player manifest contract and retains only local relative asset paths in data/rounds.json

**Checkpoint**: The curator can create a fully resolved, static playable round with evidence, while unresolved candidates remain report-only.

---

## Phase 5: User Story 3 - Reveal Reader Reactions (Priority: P2)

**Goal**: Display approved optional reader comments only in the revealed state without changing selection, score, or progression behavior.

**Independent Test**: A completed round with approved reactions displays plain-text reactions only after selection; a completed round with no reactions has no reactions UI and completes normally.

### Tests for User Story 3

- [ ] T019 [P] [US3] Add browser-independent DOM rendering coverage for reveal-only reactions, plain-text insertion, and absent reactions in src/app.test.js
- [ ] T020 [P] [US3] Add collector tests that cap approved reactions at five and retain only text, public attribution, and source issue date in src/collector.test.js

### Implementation for User Story 3

- [ ] T021 [US3] Add curator-reviewed optional reaction selection and maximum-five record construction to the collection flow in scripts/collect-newsletter-rounds.js
- [ ] T022 [US3] Add a hidden reactions container and semantic markup for revealed-round reactions in src/index.html
- [ ] T023 [US3] Render optional reaction text and public attribution with `textContent` only after `session.phase === "revealed"` in src/app.js
- [ ] T024 [US3] Style the reveal-only reaction list without changing the choice, score, or advance controls in src/styles.css

**Checkpoint**: Reactions enrich only revealed rounds and are absent for rounds without approved comments.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validate end-to-end collection and static delivery behavior, then document the curator workflow.

- [ ] T025 [P] Document collector prerequisites, reviewed-content workflow, CLI examples, replacement safeguards, and report statuses in README.md
- [ ] T026 Run the complete Node test suite and correct focused regressions in src/ and scripts/
- [ ] T027 Build, locally serve, and manually verify a resolved round with and without reactions, including an offline reload from dist/ using package.json and scripts/build.js
- [ ] T028 Run the representative ten-issue curator validation and review structured exclusions for a specific reason in scripts/collect-newsletter-rounds.js

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately.
- **Foundational (Phase 2)**: Depends on setup and blocks collector implementation.
- **User Story 1 (Phase 3)**: Depends on the foundational rules and establishes safe candidate collection.
- **User Story 2 (Phase 4)**: Depends on User Story 1 because resolution requires its discovered pair and asset staging.
- **User Story 3 (Phase 5)**: Depends on the manifest metadata validation in Phase 2 and can begin after it; merge after User Story 2 so collected reactions have a publishing path.
- **Polish (Phase 6)**: Depends on the selected user-story phases being complete.

### User Story Completion Order

```text
Setup -> Foundational -> US1 -> US2 -> Polish
                       \-> US3 -> Polish
```

### Parallel Opportunities

- `T002`, `T003`, `T004`, and `T006` modify separate setup or shared-contract files.
- `T007` and `T008` can be written in parallel before the US1 implementation tasks.
- `T013` and `T014` can be written in parallel before the US2 implementation tasks.
- `T019` and `T020` can be written in parallel before the US3 implementation tasks.
- Once Phase 2 is complete, US3's manifest/UI work can proceed alongside the US1-to-US2 collector path, coordinating only at final integration.

## Parallel Example: User Story 1

```text
Task: "Add fixture-based Games extraction tests in src/collector.test.js"
Task: "Add mocked atomic asset-write tests in src/collector.test.js"
```

## Parallel Example: User Story 3

```text
Task: "Add reveal-only reaction DOM coverage in src/app.test.js"
Task: "Add bounded reaction collection coverage in src/collector.test.js"
```

## Implementation Strategy

### MVP First

1. Complete setup and foundational contract validation.
2. Complete User Story 1 to establish conservative extraction and atomic image handling.
3. Complete User Story 2 to publish one resolved local round from a reviewed issue.
4. Run `npm test`, then use the local static server to verify the resolved round works offline.

### Incremental Delivery

1. Deliver safe candidate extraction and actionable reports.
2. Add answer resolution and atomic manifest publication to make collected pairs playable.
3. Add optional curator-reviewed reactions and reveal-only rendering.
4. Validate a representative collection run and unchanged static-host behavior.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, and user-story label rules.
- The browser never fetches newsletter pages; source URLs remain bundled audit metadata only.
- Do not publish unresolved, incomplete, ambiguous, duplicate, or failed candidates in data/rounds.json.
