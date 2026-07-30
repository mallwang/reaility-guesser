# Feature Specification: ReAIity Guesser Newsletter Image Pairs

**Feature ID**: 001-web-scraping-image-pairs  
**Created**: 2026-07-30  
**Status**: Planned

## User Scenarios

### 1. Play an imported round

Given at least one valid image pair is available locally, a player opens the game and sees one pair side by side. The player selects the image they believe is real, receives visual feedback while hovering and after selecting, then chooses to reveal the result. The game identifies the real image, explains whether the selection was correct, and awards one point only when it was correct.

### 2. Complete a game session

After resolving a round, the player moves to the next unanswered pair. After the final pair, the game displays the total score and the number of rounds played.

### 3. Prepare newsletter rounds locally

A maintainer runs the import workflow against The Deep View newsletter archive. The workflow identifies game image pairs in newsletter issues, saves each usable image locally, and records the answer key found in the following newsletter issue. It reports issues that cannot be imported rather than guessing their result.

## Functional Requirements

- FR-001: The game must present one imported image pair at a time in a side-by-side layout.
- FR-002: Each pair must include two labeled choices, Image A and Image B, and exactly one choice marked as the real image.
- FR-003: An image choice must provide a visible hover state before selection.
- FR-004: A player may select exactly one choice before revealing the result and may change the selection before revealing it.
- FR-005: The game must not reveal the answer until the player explicitly requests it after making a selection.
- FR-006: On reveal, the game must show whether the selection was correct and identify the real image.
- FR-007: The game must add one point for a correct response and no points for an incorrect response.
- FR-008: The game must prevent a resolved round from being scored more than once.
- FR-009: At session completion, the game must display total points and rounds completed.
- FR-010: The importer must associate a game pair from an issue dated YYYYMMDD with an answer from the next published newsletter issue when present.
- FR-011: The importer must save pair images as `assets/YYYYMMDD-a.<extension>` and `assets/YYYYMMDD-b.<extension>`.
- FR-012: The importer must preserve the source issue URL, source image URL, issue date, and answer evidence for every accepted round.
- FR-013: The importer must reject and report a pair with missing images, no verified answer, duplicate asset names, or an ambiguous answer.
- FR-014: The game must continue to play valid locally stored rounds when importing a later newsletter fails.

## Acceptance Criteria

- For a two-round data set, selecting and revealing the correct image on both rounds produces a final score of 2 out of 2.
- For a two-round data set, selecting the wrong image on both rounds produces a final score of 0 out of 2.
- A player cannot reveal a result until one image has been selected.
- Once revealed, selecting either image cannot change the score or the recorded answer for that round.
- An imported issue dated 20260730 produces image assets named `20260730-a` and `20260730-b` with their source extension retained.
- An issue without an answer in its following newsletter is reported as pending or skipped and is not playable.

## Success Criteria

- A player can finish a session of ten local rounds without page reload or manual score calculation.
- Every playable round has two loadable local images and a verifiable answer record.
- At least 95% of valid imported rounds render both images within two seconds on a typical local desktop connection after the page loads.
- An importer run makes no game data changes for a rejected or incomplete issue.

## Key Entities

- **Newsletter issue**: A dated source publication with its archive URL and extraction status.
- **Image pair**: A game round linked to one source issue, two locally stored images, and one answer.
- **Answer evidence**: The following issue and source text that establish which image is real.
- **Game session**: A local play-through with the ordered rounds, resolved state, and point total.

## Assumptions

- The Deep View archive exposes newsletters and their images without authentication for permitted access.
- The newsletter's Games section provides enough structure or labels to identify Image A and Image B.
- The following published newsletter, not necessarily the next calendar day, provides the relevant answer when available.
- Version one uses a curated local import initiated by a maintainer rather than a browser-side live scrape.
