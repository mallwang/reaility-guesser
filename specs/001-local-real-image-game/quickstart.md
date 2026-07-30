# Quickstart: Validate Local Real-Image Game

## Prerequisites

- Node.js 22 or later and npm 10 or later.
- The local image assets and `data/rounds.json` supplied with the project.

## Run locally

From the repository root:

```bash
npm test
npm start
```

Open the local URL printed by `serve`. Do not open `src/index.html` through
`file://`, because the manifest must be read through the local HTTP server.

## Browser validation

1. Open the game and ensure the first pair is available quickly enough to choose
   and reveal an answer within 10 seconds.
2. Choose one image. Confirm its selected state remains visible, the result says
   whether it was correct, and the designated real image is visually identified.
3. Attempt a second choice after reveal. Confirm the selected image, result, and
   score do not change.
4. Advance through every bundled round without reloading. Confirm each correct
   selection adds one point and an incorrect selection adds none.
5. Finish the final round. Confirm the final view expresses score as correct
   answers out of the number of completed rounds and does not offer another round.
6. Temporarily use an empty or malformed manifest in a disposable local copy.
   Confirm a clear unavailable-content message appears instead of a broken pair.

## Static-host parity

Deploy the same repository static assets, without modifying their relative paths,
to a static website host. Repeat the browser validation above. The manifest and
both example rounds must load without credentials, environment configuration, or a
backend.

## Contract references

- Content shape and session transitions: [data-model.md](data-model.md)
- Curator boundary, UI states, and failure behavior:
  [contracts/round-manifest.md](contracts/round-manifest.md)
