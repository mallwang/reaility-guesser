# Research Decisions

## Static HTML, CSS, and JavaScript

**Decision**: Build the game as browser-native static assets.

**Rationale**: The game has a compact interaction model and must work both locally and on static hosting without a backend or setup beyond serving files.

**Alternatives considered**: A server-rendered application was rejected because it adds deployment and runtime requirements with no current gameplay benefit.

## Version-controlled JSON round manifest

**Decision**: Store the initial example rounds in `data/rounds.json`.

**Rationale**: A plain manifest makes the example data inspectable, lets the game be tested independently of content collection, and provides one simple replacement point for future curated pairs.

**Alternatives considered**: Hard-coding rounds in JavaScript was rejected because changing content would require modifying game logic. A database was rejected because static hosting cannot depend on it.

## Bundled project-owned example images

**Decision**: Include at least two local example pairs under `assets/examples/`.

**Rationale**: The first feature must be playable end to end immediately, while leaving future image sourcing and curation outside its scope.

**Alternatives considered**: Remote placeholder URLs were rejected because they make local and static-hosted play depend on third-party availability.

## Static-file server for local play

**Decision**: Use the repository's `npm start` command to serve the files locally.

**Rationale**: Browsers consistently permit manifest loading over HTTP, unlike `file://` pages where fetch behavior varies.

**Alternatives considered**: Opening the HTML file directly was rejected because it does not reliably support loading the JSON manifest.
