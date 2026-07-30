# Round Manifest Contract

The static game reads the project-maintained `data/rounds.json` file. The initial version contains bundled example rounds; future curated pairs may replace or extend them without changing the game contract.

```json
{
  "version": 1,
  "rounds": [
    {
      "id": "example-01",
      "imageA": "assets/examples/round-01-a.svg",
      "imageB": "assets/examples/round-01-b.svg",
      "realImage": "a"
    }
  ]
}
```

## Validation Rules

- `version` is a positive integer.
- `rounds` is an array ordered in the intended play sequence.
- Each `id` is a non-empty unique string.
- `imageA` and `imageB` are non-empty relative paths to different local static assets.
- `realImage` is exactly `a` or `b`.
- A round missing any required field is unavailable for play.
- An empty `rounds` array is valid and must cause the game to show its unavailable-rounds state.

## Game UI Contract

- Before reveal, both image choices are interactive and hoverable, and one choice may be selected.
- After reveal, choice interaction is disabled, the real image is marked correct, and a selected wrong image is marked incorrect.
- Reveal is disabled until a selection exists and stays disabled after resolution.
- Next is available only after reveal; after the final round the game renders the session summary.
