# Research Decisions

## Local static game with a generated manifest

**Decision**: Serve the game as static HTML, CSS, and JavaScript, using `data/rounds.json` and local image files.

**Rationale**: The first release has no accounts, collaboration, or server-side player data. A static game is easy to open locally and separates gameplay from collection.

**Alternatives considered**: Browser-side newsletter scraping was rejected because it introduces cross-origin failures, exposes collection behavior to players, and makes existing rounds dependent on the source site.

## SQLite as the import source of truth

**Decision**: Store importer records and answer evidence in SQLite, then export valid rounds to JSON.

**Rationale**: A relational local store supports idempotent imports, source traceability, inspection of failures, and a compact game-ready manifest.

**Alternatives considered**: JSON only was rejected because it makes import state and error history harder to query safely. Base64 images in SQLite were rejected for version one because named asset files meet the requested convention and remain easy to inspect.

## Following published issue supplies answers

**Decision**: Associate a pair with the next issue in archive publication order, rather than assuming the next calendar date.

**Rationale**: Newsletters may skip weekends or holidays. Publication order matches the user's stated answer timing.

**Alternatives considered**: Fixed next-day lookup was rejected because it can miss valid results after skipped publishing days.

## Evidence-first result matching

**Decision**: Import an answer only when the following issue contains explicit evidence mapping the result to Image A or Image B; otherwise mark it pending or ambiguous.

**Rationale**: A wrong answer key undermines the entire game, while skipped candidates can be reviewed later.

**Alternatives considered**: Heuristic guessing based on surrounding text was rejected because it creates untrustworthy scoring.
