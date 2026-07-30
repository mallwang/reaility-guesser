# ReAIity Guesser

A small local-first web game: choose which image in each pair is real, reveal the result, and earn one point for each correct answer.

The game will be published as static assets. An offline importer will collect permitted newsletter rounds from The Deep View, store downloaded images in `assets/`, retain import records in a local SQLite database, and generate the game manifest at `data/rounds.json`.

## Requirements

- Node.js 22 or later
- npm 10 or later

## Commands

Start a local static server:

```bash
npm start
```

Run the test suite:

```bash
npm test
```

## Documentation

- [Application constitution](docs/constitution.md)
- [Feature 001: Newsletter image pairs](specs/001-web-scraping-image-pairs/spec.md)
- [Implementation plan](specs/001-web-scraping-image-pairs/plan.md)

## Intended Layout

```text
assets/             Downloaded image files used by the static game
data/rounds.json    Validated playable rounds
data/game.db        Local importer state; not deployed
scripts/            Offline import tooling
src/                Static HTML, CSS, and JavaScript
tests/              Automated tests
```