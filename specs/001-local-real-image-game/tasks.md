# Tasks: Local Real-Image Game

**Input**: Design documents from `/specs/001-local-real-image-game/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`, and `contracts/round-manifest.md`

**Tests**: Include Node.js built-in test-runner coverage for pure manifest validation and game-state transitions, as selected in the implementation plan.

**Organization**: Tasks are grouped by user story so each increment has an explicit goal and independent validation criterion.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the static application layout and local development commands.

- [ ] T001 Create the static application directories and initial module files in `src/`, `data/`, and `assets/examples/`
- [ ] T002 Configure the Node.js test and static-server scripts in `package.json`
- [ ] T003 [P] Create the semantic static application shell with loading, game, unavailable, and completion regions in `src/index.html`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement the shared manifest boundary that all game behavior consumes.

**⚠️ CRITICAL**: Complete this phase before implementing user stories.

- [ ] T004 [P] Add valid, invalid, duplicate-ID, ambiguous-answer, and non-local-path cases for manifest validation in `src/manifest.test.js`
- [ ] T005 Implement pure round-record validation and relative manifest loading with clear failure results in `src/manifest.js`
- [ ] T006 Connect the application boot sequence to the local round manifest loading state in `src/app.js`

**Checkpoint**: Manifest content is isolated from game behavior, malformed data cannot become playable, and the application can represent a loading or unavailable outcome.

---

## Phase 3: User Story 1 - Play an Image Guessing Round (Priority: P1) 🎯 MVP

**Goal**: Present a valid two-image round, record exactly one player selection, and explicitly reveal the correct image and result.

**Independent Test**: Supply one valid round, choose either image, and verify the selected choice, correctness message, real-image indicator, and immutable revealed state.

### Tests for User Story 1

- [ ] T007 [P] [US1] Add selection, correct-answer, incorrect-answer, and repeated-selection state-transition tests in `src/game.test.js`

### Implementation for User Story 1

- [ ] T008 [US1] Implement session initialization and immutable choose/reveal state transitions in `src/game.js`
- [ ] T009 [US1] Render the current pair, accessible choice controls, selection states, and explicit answer reveal in `src/app.js`
- [ ] T010 [US1] Style responsive choice, selected, correct, incorrect, result, and unavailable states in `src/styles.css`

**Checkpoint**: A single valid round can be played, reveals a clear outcome, and cannot have its recorded answer or score changed after reveal.

---

## Phase 4: User Story 2 - Complete a Full Game (Priority: P2)

**Goal**: Preserve score while advancing through ordered rounds and show the final score after the final reveal.

**Independent Test**: Start with two valid rounds, reveal each answer, advance without reloading, and verify final correct answers out of completed rounds.

### Tests for User Story 2

- [ ] T011 [P] [US2] Add advance, score-retention, final-round, and complete-state transition tests in `src/game.test.js`

### Implementation for User Story 2

- [ ] T012 [US2] Implement advance and completion state transitions while retaining the session score in `src/game.js`
- [ ] T013 [US2] Render round progress, score, advance control, and final score without a nonexistent next-round control in `src/app.js`
- [ ] T014 [US2] Add responsive layout and visual treatment for progress, advance, and final-score states in `src/styles.css`

**Checkpoint**: The player can finish a multi-round session in manifest order without reloading, receiving exactly one point per correct selection and a final total.

---

## Phase 5: User Story 3 - Play Bundled Content Anywhere Static Files Are Served (Priority: P3)

**Goal**: Bundle editable example rounds and images that work with the same relative paths locally and on a static host.

**Independent Test**: Run the documented static server, play both bundled rounds to completion, then deploy the unchanged files to a static host and repeat the same flow.

### Tests for User Story 3

- [ ] T015 [P] [US3] Add tests that load the bundled manifest and assert at least two valid two-choice rounds in `src/manifest.test.js`

### Implementation for User Story 3

- [ ] T016 [P] [US3] Add two permitted locally bundled image pairs in `assets/examples/`
- [ ] T017 [US3] Define two valid editable example rounds with relative local image paths in `data/rounds.json`
- [ ] T018 [US3] Handle failed current-round image loads by replacing the game with a clear unavailable-content message in `src/app.js`
- [ ] T019 [US3] Document the local server command, browser validation, and unchanged static-host parity check in `README.md`

**Checkpoint**: A fresh checkout includes two playable bundled rounds; failed image rendering and unavailable content show a clear non-playable outcome.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify the complete feature against its local-only, responsive, and hosting-parity constraints.

- [ ] T020 Run the complete Node.js unit-test suite and repair any failures in `src/game.test.js` and `src/manifest.test.js`
- [ ] T021 Perform every local browser scenario, including repeated selection and malformed-manifest handling, from `specs/001-local-real-image-game/quickstart.md`
- [ ] T022 Deploy unchanged static files and repeat the hosted browser validation in `specs/001-local-real-image-game/quickstart.md`
- [ ] T023 Review local paths, browser-only state, and exclusion of remote services or persistence against `specs/001-local-real-image-game/spec.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately.
- **Foundational (Phase 2)**: Depends on setup and blocks all user-story work.
- **User Story 1 (Phase 3)**: Depends on the manifest boundary and delivers the playable round MVP.
- **User Story 2 (Phase 4)**: Depends on User Story 1's revealed-round state and adds progression and completion.
- **User Story 3 (Phase 5)**: Depends on the foundational manifest contract; its final browser-playability validation follows User Stories 1 and 2.
- **Polish (Phase 6)**: Depends on the selected user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2; no dependency on another user story.
- **US2 (P2)**: Extends the selection/reveal session model from US1.
- **US3 (P3)**: Can prepare its assets and manifest after Phase 2, but validates the full player flow after US1 and US2.

### Parallel Opportunities

- T003 and T004 can proceed in parallel after T001.
- T007 can be authored independently before T008; T011 can be authored independently before T012.
- T015 and T016 can proceed in parallel after the manifest validator exists.
- Static-host validation T022 is independent of the local constraint review T023 after the complete game is ready.

## Parallel Example: User Story 3

```text
Task: "Add tests that load the bundled manifest and assert at least two valid two-choice rounds in src/manifest.test.js"
Task: "Add two permitted locally bundled image pairs in assets/examples/"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete setup and the manifest-validation foundation.
2. Write and pass the US1 state-transition tests.
3. Build the selection and reveal UI, then verify one supplied valid round in a browser.
4. Stop and validate the explicit-result, distinct-state, and repeated-selection behavior.

### Incremental Delivery

1. Deliver US1 for a clear single-round guessing experience.
2. Add US2 to make the game a continuous multi-round session with final scoring.
3. Add US3 assets, manifest content, image-failure behavior, and local/static-host parity documentation.
4. Run the full automated and manual validation sequence.

## Notes

- Every task follows the required checklist format: checkbox, sequential ID, optional parallel marker, user-story label where applicable, and an exact file path.
- Do not add backend, accounts, persistence, remote content, leaderboards, multiplayer, difficulty modes, or image-import tooling.
