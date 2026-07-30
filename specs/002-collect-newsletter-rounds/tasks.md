# Tasks: Collect Newsletter Rounds

**Input**: Design documents from `/specs/002-collect-newsletter-rounds/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md), [contracts/round-manifest.md](contracts/round-manifest.md)

**Tests**: Automated tests are required by the plan and quickstart. Use Node's
built-in test runner with deterministic archive/newsletter HTML fixtures and
mocked network/filesystem seams.

**Organization**: Tasks cover one independently testable collection story. A
complete same-issue `Real.png`/`Fake.png` pair is sufficient to publish a round;
no later-issue resolution, poll traversal, comment collection, or browser UI work
is in scope.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the collector-only parser dependency and establish fixtures that
match the observed source without changing browser runtime dependencies.

- [x] T001 Add the Cheerio collection-time dependency and lockfile entry in package.json and package-lock.json
- [ ] T002 [P] Replace preliminary fixtures with deterministic archive and issue HTML reproducing `GAMES`, ignored poll links, `Real.png`, and `Fake.png` in scripts/fixtures/newsletter/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define source vocabulary, report records, and manifest provenance
validation required by collection.

**CRITICAL**: Complete this phase before implementing the collection story.

- [ ] T003 [P] Update source rules for archive entries, `GAMES`, `Real.png`, `Fake.png`, and ignored links in scripts/collector/source-config.js
- [ ] T004 [P] Align created, skipped, duplicate, and failed outcome records with same-issue label failures in scripts/collector/report.js
- [ ] T005 Extend optional single-issue provenance validation while preserving legacy round compatibility in src/manifest.js
- [ ] T006 [P] Replace reaction metadata coverage with same-issue provenance validation coverage in src/manifest.test.js

**Checkpoint**: Shared source rules and the offline manifest contract are ready.

---

## Phase 3: User Story 1 - Collect a Playable Newsletter Round (Priority: P1)

**Goal**: Reliably select a dated newsletter issue, identify its one labelled real
and fake Games pair, and atomically publish a local playable round without
following irrelevant links.

**Independent Test**: With archive and issue fixtures, collection derives
`YYYYMMDD-real.ext` and `YYYYMMDD-fake.ext`, writes both validated images together,
sets `realChoiceId` to `real`, and reports malformed, duplicate, and failed cases
without writes.

### Tests for User Story 1

- [ ] T007 [P] [US1] Add fixture-based tests for archive date/link discovery and bounded `GAMES` extraction with exactly one `Real.png` and one `Fake.png` in src/collector.test.js
- [ ] T008 [P] [US1] Add collector tests proving poll, comment, original-image, and AI-image links are ignored in src/collector.test.js
- [ ] T009 [P] [US1] Add mocked filesystem and fetch tests for image response validation, atomic real/fake writes, date collisions, and exact replacement authorization in src/collector.test.js
- [ ] T010 [P] [US1] Add collector tests for atomic manifest merging, explicit `realChoiceId`, and exact `--replace YYYYMMDD` overrides in src/collector.test.js

### Implementation for User Story 1

- [ ] T011 [US1] Implement archive issue retrieval and displayed-date parsing in scripts/collector/archive.js
- [ ] T012 [US1] Implement Cheerio-based bounded Games extraction that requires one `Real.png` and one `Fake.png` image and ignores unrelated links in scripts/collector/extract.js
- [ ] T013 [US1] Implement validated temporary downloads, extension preservation, date collision preflight, and atomic real/fake pair commits in scripts/collector/assets.js
- [ ] T014 [US1] Implement manifest preflight, same-issue provenance construction, atomic JSON merge, and exact-date replacement in scripts/collector/manifest.js
- [ ] T015 [US1] Implement `--issue-url` and `--replace YYYYMMDD` CLI orchestration, resolving labels before committing assets and data/rounds.json in scripts/collect-newsletter-rounds.js
- [ ] T016 [US1] Verify generated records conform to the player manifest contract and retain only local relative asset paths in data/rounds.json

**Checkpoint**: A curator can create a fully resolved static playable round from
one qualifying issue, while malformed and duplicate candidates remain report-only.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate end-to-end collection and static delivery behavior, then
document the curator workflow.

- [ ] T017 [P] Document archive selection, label requirements, ignored links, CLI examples, replacement safeguards, and report statuses in README.md
- [ ] T018 Run the complete Node test suite and correct focused regressions in src/ and scripts/
- [ ] T019 Build, locally serve, and manually verify a resolved round and offline reload from dist/ using package.json and scripts/build.js
- [ ] T020 Run the representative ten-issue curator validation and review structured exclusions for a specific reason in scripts/collect-newsletter-rounds.js

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately.
- **Foundational (Phase 2)**: Depends on setup and blocks collector implementation.
- **User Story 1 (Phase 3)**: Depends on foundational source rules and establishes
  complete safe collection.
- **Polish (Phase 4)**: Depends on User Story 1.

### User Story Completion Order

```text
Setup -> Foundational -> US1 -> Polish
```

### Parallel Opportunities

- `T002`, `T003`, `T004`, and `T006` modify separate fixture, source-rule,
  reporting, and manifest-test files.
- `T007` through `T010` can be written in parallel before collector implementation.

## Parallel Example: User Story 1

```text
Task: "Add fixture-based archive and label extraction tests in src/collector.test.js"
Task: "Add mocked atomic asset-write tests in src/collector.test.js"
```

## Implementation Strategy

### MVP First

1. Complete setup and foundational contract validation.
2. Complete User Story 1 to establish safe same-issue extraction and atomic
   publication.
3. Run `npm test`, then use the local static server to verify the resolved round
   works offline.

### Incremental Delivery

1. Deliver archive selection, labelled pair extraction, and actionable reports.
2. Add atomic assets and manifest publication to make collected pairs playable.
3. Validate representative collection and unchanged static-host behavior.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker,
  and user-story label rules.
- The browser never fetches newsletter pages; source URLs remain bundled audit
  metadata only.
- Do not publish skipped, duplicate, or failed candidates in data/rounds.json.
