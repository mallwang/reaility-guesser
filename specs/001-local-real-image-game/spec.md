# Feature Specification: Local Real-Image Game

**Feature Branch**: `001-local-real-image-game`

**Created**: 2026-07-30

**Status**: Draft

**Input**: User description: "Build a small static web game where a player is shown pairs of locally bundled images and guesses which image is real. The game must load its rounds from a local manifest, let the player choose one image, explicitly reveal whether the choice was correct, award one point for each correct answer, progress through all available rounds without reloading, and show a final score. It must include at least two playable example rounds, work from a local static-file server and unchanged static hosting, keep content separate from gameplay behavior, and require no backend, account, credentials, remote persistence, or environment configuration. Out of scope are leaderboards, multiplayer, sign-in, difficulty modes, image collection/import tooling, and remote data."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Play an Image Guessing Round (Priority: P1)

As a player, I want to compare a pair of images and choose the one I believe is real, so that I can play a clear guessing game.

**Why this priority**: Selecting an image and understanding whether it was the real one is the core game experience.

**Independent Test**: Start the game, select either image in the first available pair, and confirm that the choice and its result are shown clearly.

**Acceptance Scenarios**:

1. **Given** a playable round is displayed, **When** the player selects one of its two images, **Then** the game records that selection and visibly distinguishes it from the unselected image.
2. **Given** the player has selected an image, **When** the game reveals the answer, **Then** it explicitly states whether the selected image was correct and identifies the real image.
3. **Given** a player selects an incorrect image, **When** the answer is revealed, **Then** the player receives no point for that round and the correct image remains identifiable.

---

### User Story 2 - Complete a Full Game (Priority: P2)

As a player, I want to move through every available image pair and see my total score, so that I can finish the game in one continuous session.

**Why this priority**: A complete round sequence and final score make the game a coherent activity rather than a single comparison.

**Independent Test**: Play every available round in order, revealing each result, and verify that the final screen shows the number of correct choices out of the total number of rounds.

**Acceptance Scenarios**:

1. **Given** an answer has been revealed and another round is available, **When** the player proceeds, **Then** the next image pair is displayed without reloading the page and the current score is retained.
2. **Given** the player chose the real image in a round, **When** the answer is revealed, **Then** the score increases by exactly one point.
3. **Given** the player has completed the last available round, **When** its answer is revealed and the player proceeds, **Then** the game displays the final score as correct answers out of total rounds.

---

### User Story 3 - Play Bundled Content Anywhere Static Files Are Served (Priority: P3)

As a player or host, I want the game to use bundled example image pairs and run unchanged from a local static-file server or static website host, so that it is immediately playable without setup or connected services.

**Why this priority**: The game must be portable and demonstrable from a fresh checkout while allowing future curators to update rounds separately from gameplay.

**Independent Test**: Serve the same game files locally and from a static host, then play both bundled example rounds in each environment without providing credentials or configuration.

**Acceptance Scenarios**:

1. **Given** the game files are served by a local static-file server, **When** a player opens the game, **Then** at least two playable example rounds load with their two bundled images each.
2. **Given** unchanged game files are served by a static website host, **When** a player opens the game, **Then** the same rounds, choices, answer reveals, and final scoring are available.
3. **Given** a curator changes a valid round entry or its bundled image references, **When** the game is next opened, **Then** the updated round content is used without requiring a gameplay-rule change.

### Edge Cases

- If the round collection is unavailable, empty, or contains no playable rounds, the game shows a clear non-playable message instead of presenting a broken choice interface.
- If a round is missing one image or has no unambiguous real-image answer, the game does not present that malformed round as playable.
- If a player tries to select an image again after the answer is revealed, the recorded choice, result, and score remain unchanged.
- If the player reaches the final round, no control offers a nonexistent subsequent round; the player can see the final score.
- If a bundled image cannot be displayed, the affected round is not shown as a valid playable pair and the player receives a clear message.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The game MUST load its playable rounds from a local, version-controlled round manifest rather than hard-coding round content into gameplay behavior.
- **FR-002**: Each playable round MUST provide exactly two locally bundled, displayable images and exactly one unambiguous image designated as real.
- **FR-003**: The game MUST include at least two valid, playable example rounds in a fresh checkout.
- **FR-004**: The game MUST display the two images from the current round and allow the player to choose exactly one before an answer is revealed.
- **FR-005**: After a player makes a choice, the game MUST explicitly reveal whether that choice was correct and identify the real image using visually distinct states.
- **FR-006**: The game MUST award exactly one point for each round in which the player selects the designated real image and zero points for an incorrect selection.
- **FR-007**: The game MUST prevent a revealed round from changing the player's selection or altering the score.
- **FR-008**: After an answer is revealed, the game MUST allow the player to advance to the next available round without reloading the page and MUST retain the current score during that session.
- **FR-009**: After the final round, the game MUST display the final score as the number of correct answers and the total number of completed rounds.
- **FR-010**: The same unchanged game files MUST be playable from the documented local static-file server and a static website host.
- **FR-011**: The game MUST require no backend, account, credentials, remote persistence, remote content, or environment configuration to play.
- **FR-012**: Round content, including image references and correct answers, MUST be independently editable without changing the gameplay interaction or scoring rules.
- **FR-013**: The game MUST provide a clear user-facing outcome when no valid playable rounds can be loaded.
- **FR-014**: The game MUST NOT include leaderboards, multiplayer, sign-in, difficulty modes, image collection or import tools, or remote data features.

### Key Entities

- **Round Manifest**: The local collection of available rounds, kept separately from gameplay behavior.
- **Round**: One playable comparison containing two bundled image choices and the identity of the single real image.
- **Image Choice**: A displayable locally bundled image within a round, including the information needed to distinguish it for the player and identify it as real or not.
- **Game Session**: A player's in-browser progression through the currently loaded rounds, including their current round, recorded selections, and score.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A player can make a choice and see whether it is correct within 10 seconds of opening a valid first round.
- **SC-002**: 100% of valid bundled rounds display two selectable images, one unambiguous correct answer, and an explicit result after a choice.
- **SC-003**: A player can complete all bundled example rounds, including answer reveals and final score, in one continuous session without a page reload.
- **SC-004**: The final result reports a score whose correct-answer count equals the number of revealed correct selections and whose total equals the number of completed rounds.
- **SC-005**: The complete game is playable with at least two bundled rounds from both the documented local static-file server and an unchanged static website host, with no credentials or configuration supplied by the player.
- **SC-006**: A curator can replace or add a valid round's content by editing only the round manifest and bundled assets, while the player-facing game loop and scoring behavior remain unchanged.

## Assumptions

- The intended experience is a single-player, in-browser session; a new browser load starts a new game session.
- Example image pairs are provided as project-owned or otherwise permitted bundled assets suitable for local redistribution.
- Rounds are presented in their manifest order, which provides a predictable sequence for the initial version.
- The documented local server is sufficient for development and validation; no special hosting configuration beyond serving static files is needed.
- Accessibility and responsive presentation should make choices, result states, progression, and final score understandable on typical desktop and mobile browser viewports.
