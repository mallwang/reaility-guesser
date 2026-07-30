# ReAIity Guesser

A small static web game: choose which image in each pair is real, reveal the result, and earn one point for each correct answer. It includes playable example pairs now; curated image pairs can replace them later without changing the game logic.

The game runs through a local static-file server or unchanged on a static website host. It requires no backend service, database, account, credentials, or environment variables.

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
- [Feature 001: Local game shell](specs/001-local-game-shell/spec.md)
- [Implementation plan](specs/001-local-game-shell/plan.md)

## Intended Layout

```text
assets/examples/    Bundled example image pairs
data/rounds.json    Version-controlled playable rounds
src/                Static HTML, CSS, and JavaScript
tests/              Automated tests
```
