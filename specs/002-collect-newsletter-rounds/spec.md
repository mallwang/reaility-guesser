# Feature Specification: Collect Newsletter Rounds

**Feature Branch**: `002-collect-newsletter-rounds`

**Created**: 2026-07-30

**Status**: Draft

**Input**: User description: "Add a local collection tool that finds image-pair games in The Deep View newsletter, bundles the pairs and next-day answers, and shows relevant reader comments after a player chooses."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Collect a Playable Newsletter Round (Priority: P1)

A content curator runs a local collection process for a newsletter issue. The process finds that issue's Games image pair, captures both images, and creates a complete local game round using the issue date as its identity.

**Why this priority**: The game needs authentic, locally bundled image pairs before players can use any new content.

**Independent Test**: Run the collection process for a known qualifying issue and verify that exactly two local image files and one corresponding round entry are produced with the issue date and the two image choices.

**Acceptance Scenarios**:

1. **Given** a newsletter issue containing a Games section with one image pair, **When** a curator collects that issue, **Then** both images are saved as one pair in the local assets collection using the newsletter date and distinct `a` and `b` suffixes.
2. **Given** an issue without a Games section or without a complete image pair, **When** a curator collects that issue, **Then** no incomplete round is added and the curator receives a clear reason.
3. **Given** an issue that has already been collected, **When** a curator collects it again, **Then** the process does not silently replace the existing local pair or answer data.

---

### User Story 2 - Capture the Verified Answer (Priority: P1)

A content curator links each collected pair to the answer published at the end of the following day's newsletter so the game can determine which image is real.

**Why this priority**: A pair is not playable until it has one unambiguous verified answer.

**Independent Test**: For a collected pair with a next-day answer, inspect its local round entry and confirm that exactly one of the `a` or `b` images is identified as the real image and that the answer source is traceable to the following issue.

**Acceptance Scenarios**:

1. **Given** a collected Games pair and a following newsletter issue that reveals its result, **When** the curator collects answer information, **Then** the pair records exactly one correct image and the date of the resolving issue.
2. **Given** the following newsletter issue does not provide a clear result for the pair, **When** the curator collects answer information, **Then** the pair is kept out of the playable round set and identified as awaiting resolution.

---

### User Story 3 - Reveal Reader Reactions (Priority: P2)

A player who has selected an image can read a small set of relevant newsletter reader comments about that same pair after the answer is revealed.

**Why this priority**: Reader reactions add context and replay value, but correct gameplay remains useful without them.

**Independent Test**: Complete a round that has captured comments and verify that reactions for that round appear only after the player's selection and answer reveal.

**Acceptance Scenarios**:

1. **Given** a completed round with captured reader comments, **When** a player selects an image and sees the answer, **Then** the player can see the associated comments with no author identity beyond what the newsletter publicly displays.
2. **Given** a completed round with no usable reader comments, **When** a player sees the answer, **Then** the game continues normally without an empty reactions area or an error.

### Edge Cases

- A newsletter Games section contains more than two images, decorative images, or unrelated media; only a clearly identifiable pair may become a round.
- The collection source changes page layout, blocks access, or returns an unavailable issue; the collection process reports the issue and does not create partial content.
- The following issue resolves a different game, resolves several games, or describes the answer ambiguously; a curator can identify the pair as unresolved rather than guessing.
- Two qualifying issues share a date due to edition or time-zone labeling; the curator is alerted to the naming collision before assets are added.
- A captured comment includes sensitive personal information or content unsuitable for the game; it is excluded from the bundled reactions.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The system MUST provide a local, curator-operated process that reads The Deep View newsletter archive and identifies issues containing a Games section with a complete two-image pair.
- **FR-002**: For each qualifying issue, the system MUST retain both displayed game images in the local assets collection, using the issue's publication date in `YYYYMMDD-a` and `YYYYMMDD-b` asset names, with their original file extensions retained when available.
- **FR-003**: The system MUST create one local round record per qualifying issue that associates the two saved image choices with the newsletter issue date and original issue location.
- **FR-004**: The system MUST inspect the next available newsletter issue for the resolution of each collected pair and record which saved image is real, along with the resolving issue's date and source location.
- **FR-005**: The system MUST exclude any pair from the playable round set until exactly one correct choice can be verified from a newsletter resolution.
- **FR-006**: The system MUST prevent accidental duplication or replacement when a collection run encounters an already stored newsletter date, unless a curator explicitly requests a replacement.
- **FR-007**: The system MUST report skipped, incomplete, unresolved, duplicate, and failed issues so a curator can review them without inspecting generated content manually.
- **FR-008**: The system MUST preserve the existing game's local, bundled content model: players must not need to access the newsletter or any remote source while playing.
- **FR-009**: The system MUST support associating a bounded set of publication-appropriate reader comments with a collected pair, including the source issue date and any display attribution that was publicly provided.
- **FR-010**: The game MUST show a round's associated reader comments only after the player has selected an image and the answer has been revealed.
- **FR-011**: The system MUST allow a valid resolved pair with no suitable comments to remain playable.

### Key Entities

- **Newsletter Issue**: A dated Deep View publication used as either the source of a Games pair or the source of the following-day resolution; includes its publication date and source location.
- **Collected Pair**: The two locally bundled images discovered in one Games section, identified by the original issue date and `a`/`b` choice suffixes.
- **Round Resolution**: The verified association between a collected pair, its one real-image choice, and the following issue that published the result.
- **Reader Reaction**: A publication-appropriate comment associated with one collected pair, retaining only the text and public display attribution needed for the game.
- **Collection Report**: A curator-facing record of issues processed, rounds created, and issues skipped, unresolved, duplicated, or failed.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: For a test set of 10 newsletter issues known to contain complete Games pairs and next-day resolutions, the curator can produce 10 playable local rounds with both images and the correct answer in a single collection session.
- **SC-002**: Every playable collected round has exactly two locally available images, exactly one verified real-image choice, and source dates for both the pair and its resolution.
- **SC-003**: A player can open and complete any collected round while offline after the site's local content has been bundled.
- **SC-004**: At least 95% of qualifying issues in a representative 20-issue collection run are either converted into a verified round or appear in the collection report with a specific reason for exclusion.
- **SC-005**: For a round with captured reactions, 100% of sampled player sessions show reactions only after answer reveal; rounds without reactions remain completable without a missing-content message.

## Assumptions

- The Deep View newsletter archive and individual issue pages are publicly accessible to the curator during collection, and use of their material is permitted for this project's intended use.
- The next available issue after a Games pair normally contains the result for that pair; issues that do not do so remain unresolved rather than being inferred.
- A newsletter publication date is sufficient as the canonical identity and filename prefix for an issue under normal archive conditions.
- The initial collection scope is limited to the newsletter's Games image-pair feature and does not collect other editorial images or game formats.
- Reader comments are optional enhancement content and are limited to a small, manually reviewable set that is suitable for display to players.
- Collected content is reviewed by a curator before it is committed as bundled game content.
