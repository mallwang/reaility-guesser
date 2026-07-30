# Feature Specification: ReAIity Guesser Local Game Shell

**Feature ID**: 001-local-game-shell  
**Created**: 2026-07-30  
**Status**: Planned

## User Scenarios

### 1. Play a bundled example round

Given the static game assets are served locally or by a static website host, a player opens the game and sees one bundled image pair side by side. The player selects the image they believe is real, receives visual feedback while hovering and after selecting, then explicitly reveals the result. The game identifies the real image, explains whether the selection was correct, and awards one point only when it was correct.

### 2. Complete an example game session

After resolving a round, the player moves to the next unanswered bundled pair. After the final pair, the game displays the total score and number of rounds played without reloading the page.

### 3. Publish the game as static assets

A maintainer places the web assets on a static website host, or serves the same files with a local static-file server. The game, manifest, and bundled example images load without a backend service, account, or runtime configuration.

## Functional Requirements

- FR-001: The game must be composed only of static web assets that can be served by a local static-file server or a static website host.
- FR-002: The game must load its bundled rounds from a local JSON manifest using relative asset paths.
- FR-003: The repository must include at least two example image pairs and a manifest that makes them playable.
- FR-004: The game must present one round at a time in a side-by-side layout with labeled choices, Image A and Image B.
- FR-005: Each round must identify exactly one choice as the real image.
- FR-006: An unanswered image choice must provide a visible hover state.
- FR-007: A player may select exactly one choice before revealing and may change that selection before revealing.
- FR-008: The game must not reveal the answer until the player explicitly requests it after selecting an image.
- FR-009: On reveal, the game must show whether the selection was correct, identify the real image, and disable further selection for that round.
- FR-010: The game must add one point for a correct response and no points for an incorrect response, and it must not score a resolved round more than once.
- FR-011: After reveal, the player must be able to advance to the next round; after the final round, the game must display total points and completed rounds.
- FR-012: When the manifest has no rounds or cannot provide a complete round, the game must show a clear unavailable-rounds state instead of failing silently.

## Acceptance Criteria

- For a two-round data set, selecting and revealing the correct image on both rounds produces a final score of 2 out of 2.
- For a two-round data set, selecting the wrong image on both rounds produces a final score of 0 out of 2.
- A player cannot reveal a result until one image has been selected.
- Once revealed, selecting either image cannot change the score or the recorded answer for that round.
- The example images and manifest load when served with the documented local command and when hosted as unchanged static assets.
- An empty manifest displays an unavailable-rounds state without a JavaScript error.

## Success Criteria

- A player can finish the bundled example session without a page reload or manual score calculation.
- A new maintainer can start the game locally with the documented command and play the example rounds.
- The deployed static files require no server-side code, database, credentials, or environment variables.
- Replacing the example images and manifest entries with future image pairs does not require changes to the game UI or scoring logic.

## Key Entities

- **Round manifest**: A static JSON file listing playable rounds in display order.
- **Game round**: Two local image paths, labels, and one answer key.
- **Game session**: In-memory state containing the current round, selection, resolved rounds, and score.
- **Example asset**: A bundled local image used to make the initial game playable before curated image pairs are available.

## Assumptions

- A local static-file server is used for local play so the browser can load the JSON manifest consistently.
- Example images are project-owned placeholders and may be replaced by curated image pairs later.
- Future collection, import, and source-traceability work is out of scope for this feature and will be specified separately.
