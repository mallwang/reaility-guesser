# Implementation Plan: ReAIity Guesser Local Game Shell

## Technical Direction

Create a static HTML, CSS, and JavaScript game. It loads a version-controlled JSON manifest and bundled example image assets through relative paths. All game state exists in memory in the browser; no backend, database, account, credentials, or build step is required to play.

The same files must work through the documented local static-file server and when deployed unchanged to a static website host.

## Proposed Project Layout

```text
assets/
  examples/
    round-01-a.svg
    round-01-b.svg
    round-02-a.svg
    round-02-b.svg
data/
  rounds.json
src/
  index.html
  styles.css
  game.js
tests/
  game/
```

## Architecture

1. **Static manifest**: `data/rounds.json` supplies the ordered example rounds, their two relative image paths, and the answer key.
2. **Game UI**: `src/game.js` fetches and validates the manifest, renders one round at a time, and updates in-memory session state.
3. **Interaction state**: A round is selectable before reveal. Revealing marks the real image, scores the round once, and enables advancing. The final round shows the summary.
4. **Deployment**: A local static-file server and a static website host both expose the same repository assets; no runtime service is involved.

## Delivery Steps

1. Add two project-owned example image pairs and a valid `data/rounds.json` manifest.
2. Add the static HTML page, responsive side-by-side choice layout, and stable image-choice containers.
3. Implement loading, empty-state, selection, hover, reveal, result, next-round, and final-summary behavior.
4. Add tests for manifest handling, selection gating, correct and incorrect scoring, prevention of double scoring, navigation, and the final summary.
5. Verify local serving with `npm start` and a production-style static deployment preview.

## Completion Gates

- The bundled two-round game meets every gameplay acceptance criterion.
- The manifest and all bundled example assets load through `npm start`.
- Empty or invalid round data produces an understandable unavailable-rounds state.
- The application has no network dependency beyond serving its own static files.
