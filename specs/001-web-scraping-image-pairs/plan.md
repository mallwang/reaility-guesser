# Implementation Plan: ReAIity Guesser Newsletter Image Pairs

## Technical Direction

Create a static HTML, CSS, and JavaScript game that reads a local JSON round manifest and image files from `assets/`. Create a separate local command-line importer that retrieves permitted newsletter archive pages, extracts candidate game pairs, obtains the answer from the following published issue, downloads image assets, and atomically updates the manifest. Use SQLite as the importer-owned source of truth and generate JSON for the static game.

This keeps the deployed surface tiny while providing structured local persistence, traceability, and safe re-import behavior.

## Proposed Project Layout

```text
assets/
  YYYYMMDD-a.<extension>
  YYYYMMDD-b.<extension>
data/
  game.db
  rounds.json
scripts/
  import_newsletters.py
src/
  index.html
  styles.css
  game.js
tests/
  importer/
  game/
```

## Architecture

1. **Importer**: Discovers newsletter archive entries in publication order, fetches pages at a conservative rate, and finds a Games section. It extracts Image A and Image B URLs, then searches the next published issue for result evidence.
2. **Persistence**: SQLite stores import attempts, issues, image-pair metadata, local asset paths, normalized answer choice, and answer evidence. A successful transaction writes assets to a temporary location, validates them, then promotes the assets and database rows together as far as the file system allows.
3. **Manifest export**: The importer exports only valid, complete rounds to `data/rounds.json`. The static game does not contain source-site scraping or answer-discovery logic.
4. **Game UI**: On load, the game reads the manifest, presents the next unresolved pair, records an in-memory choice, reveals the answer only after an explicit action, updates the score once, and renders a summary after the final round.

## Delivery Phases

### Phase 1: Foundation and local game shell

- Add the static page, responsive side-by-side image-choice layout, and fixed-size choice containers.
- Define empty, selected, correct, incorrect, and disabled states, including hover animation for unanswered choices.
- Add a tiny sample manifest and locally supplied placeholder test assets.
- Implement round navigation, reveal gating, score accumulation, and final score rendering.

### Phase 2: Persistent round model and importer

- Create the SQLite schema and a deterministic JSON manifest exporter.
- Implement archive discovery and a single-issue parser behind testable functions.
- Extract image candidates only from the Games section and normalize them to Image A and Image B.
- Match each pair to answer evidence in the next published issue; quarantine incomplete and ambiguous candidates.
- Download assets using date-based names and store source metadata.

### Phase 3: Validation and operational polish

- Add fixture-based parser tests for valid, missing, ambiguous, and result-pending issues.
- Add game behavior tests for selection, reveal, scoring, and final summary.
- Add importer dry-run output, an import report, and idempotency tests.
- Document local setup, permitted import use, and the manual review process for rejected candidates.

## Implementation Sequence

1. Set up the static game and validate the full scoring loop using sample local rounds.
2. Define the SQLite schema, manifest format, and asset naming validation.
3. Build and test extraction against saved newsletter fixtures before touching live pages.
4. Add controlled live import, result matching, asset download, and atomic publishing.
5. Run end-to-end import on a small, manually reviewed issue set and play every imported round.

## Risks and Mitigations

| Risk                                    | Mitigation                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Newsletter markup changes               | Keep section detection and answer matching isolated, fixture-tested, and report unmatched issues. |
| An issue lacks a next-newsletter answer | Record it as pending; exclude it from the playable manifest.                                      |
| Image links expire or are inaccessible  | Preserve source URLs and status; validate downloaded local files before publishing a round.       |
| Copyright or publisher restrictions     | Review terms and robots directives before importing; keep imports local and rate-limited.         |
| Ambiguous wording in results            | Require explicit evidence mapping to A or B; route ambiguity to manual review.                    |

## Completion Gates

- The static sample game passes all gameplay acceptance criteria.
- Importer fixtures demonstrate correct pair extraction and next-issue result association.
- Every exported round passes manifest and local-file validation.
- A manual review confirms source-use compliance before any archive-wide import.
