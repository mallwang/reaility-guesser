# Feature Specification: Collect Newsletter Rounds

**Feature Branch**: `002-collect-newsletter-rounds`
**Created**: 2026-07-30
**Status**: Draft
**Input**: User description: "Add a local collection tool that finds image-pair games in The Deep View newsletter archive and bundles each verified pair for offline play."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Collect a Playable Newsletter Round (Priority: P1)

A content curator selects a dated issue from The Deep View newsletter archive and
runs a local collection process. The process finds that issue's Games pair,
recognizes which image is real from the source labels, and creates a complete
local game round.

**Why this priority**: The game needs authentic, locally bundled image pairs and
an unambiguous answer before players can use new content.

**Independent Test**: Run the collection process for a known qualifying issue and
verify that one `-real` asset, one `-fake` asset, and one corresponding playable
round entry are produced using the issue date.

**Acceptance Scenarios**:

1. **Given** an archive entry with a displayed publication date and an issue link,
   **When** a curator selects that issue, **Then** the process uses the archive date
   as the round identity and asset-name prefix.
2. **Given** a selected issue whose Games section has exactly one image labelled
   `Real.png` and one image labelled `Fake.png`, **When** a curator collects it,
   **Then** both images are saved locally as `YYYYMMDD-real.ext` and
   `YYYYMMDD-fake.ext`, and the local round records `real` as the sole correct
   choice.
3. **Given** a selected issue without a complete, uniquely labelled pair, **When**
   a curator collects it, **Then** no incomplete round is added and the curator
   receives a clear reason.
4. **Given** an issue that has already been collected, **When** a curator collects
   it again, **Then** the process does not silently replace the existing local
   pair or round.

### Edge Cases

- A newsletter Games section contains missing, repeated, or differently named
  real/fake labels; the issue is excluded rather than guessed.
- A Games section contains decorative images, poll links, reader comments, or
  external image links; they are not followed or stored.
- The collection source changes page layout, blocks access, or returns an
  unavailable issue; the collection process reports the issue and creates no
  partial content.
- Two qualifying issues share a date due to edition or time-zone labeling; the
  curator is alerted to the naming collision before assets are added.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The system MUST provide a local, curator-operated process that
  reads The Deep View newsletter archive and identifies dated issue links.
- **FR-002**: The system MUST examine only a selected issue's Games content and
  accept it only when it contains exactly one image labelled `Real.png` and one
  image labelled `Fake.png`.
- **FR-003**: The system MUST retain the accepted displayed images in the local
  assets collection using the issue publication date in `YYYYMMDD-real` and
  `YYYYMMDD-fake` asset names, with original file extensions retained when safely
  available.
- **FR-004**: The system MUST create one local round record per accepted issue
  that associates the saved `real` and `fake` choices with the newsletter issue
  date and records `real` as the correct choice.
- **FR-005**: The system MUST ignore Games poll links, reader comments, and
  external original-image or AI-image links; it MUST NOT follow, bundle, or use
  them to determine a round's answer.
- **FR-006**: The system MUST prevent accidental duplication or replacement when
  a collection run encounters an already stored newsletter date, unless a curator
  explicitly requests a replacement.
- **FR-007**: The system MUST report created, skipped, duplicate, and failed
  issues so a curator can review outcomes without inspecting generated content
  manually.
- **FR-008**: The system MUST preserve the existing game's local, bundled content
  model: players must not need to access the newsletter or any remote source while
  playing.

### Key Entities

- **Archive Entry**: A dated Deep View archive listing that identifies one
  newsletter issue and its location.
- **Newsletter Issue**: A dated Deep View publication containing a candidate
  Games pair and source labels used to classify it.
- **Collected Pair**: The two locally bundled images discovered as the single
  `Real.png`/`Fake.png` pair in one Games section.
- **Playable Round**: The date-identified local round with `real` and `fake`
  choices and an explicit `realChoiceId` of `real`.
- **Collection Report**: A curator-facing record of processed, created, skipped,
  duplicated, and failed issues.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: For a test set of 10 newsletter issues known to contain one
  complete `Real.png`/`Fake.png` Games pair, the curator can produce 10 playable
  local rounds in a single collection session.
- **SC-002**: Every playable collected round has exactly two locally available
  images, one explicit correct `real` choice, and the source issue date.
- **SC-003**: A player can open and complete any collected round while offline
  after the site's local content has been bundled.
- **SC-004**: At least 95% of issues in a representative 20-issue collection run
  are either converted into a playable round or appear in the collection report
  with a specific reason for exclusion.

## Assumptions

- The Deep View archive and issue pages are publicly accessible to the curator,
  and use of their material is permitted for this project's intended use.
- A qualifying issue exposes its displayed game images and `Real.png` and
  `Fake.png` labels in its page content.
- A newsletter publication date is a sufficient canonical identity and filename
  prefix under normal archive conditions.
- Initial scope is limited to the Games image-pair feature and excludes polls,
  comments, and other editorial images or game formats.
- Collected content is reviewed by a curator before it is committed as bundled
  game content.
