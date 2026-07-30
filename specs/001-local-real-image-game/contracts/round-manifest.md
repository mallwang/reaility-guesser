# Round Manifest and UI Contract

## Purpose

This contract defines the static content boundary between curators and the game.
Curators may add or replace authorized local assets and manifest records without changing
gameplay, scoring, or DOM behavior.

## Manifest example

```json
[
  {
    "id": "example-round",
    "prompt": "Which forest photograph is real?",
    "choices": [
      {
        "id": "a",
        "label": "Image A",
        "imageSrc": "./assets/rounds/example-a.jpg",
        "alt": "Sunlight through a forest canopy"
      },
      {
        "id": "b",
        "label": "Image B",
        "imageSrc": "./assets/rounds/example-b.jpg",
        "alt": "A forest path surrounded by trees"
      }
    ],
    "realChoiceId": "a"
  }
]
```

The required fields and their validity rules are defined in
[data-model.md](../data-model.md). All `imageSrc` values must be local relative
paths; manifests must not refer to a network resource.

## UI state contract

| State       | Required user-facing content                                                                                                        | Allowed action                                                   |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Loading     | Status that game content is being prepared.                                                                                         | None                                                             |
| Choosing    | Round position, prompt, two choices, and current score.                                                                             | Select exactly one choice.                                       |
| Revealed    | Recorded choice, visually distinct correct and incorrect states, explicit correct/incorrect message, and real-image identification. | Advance when another round exists; finish after the final round. |
| Complete    | Final score expressed as correct answers out of completed rounds.                                                                   | No nonexistent next-round control.                               |
| Unavailable | Clear explanation that no valid playable rounds are available.                                                                      | None                                                             |

Choice controls must expose their accessible labels and selected, correct, and
incorrect state to assistive technology. Presentation must be responsive so two
choices, result text, and advance control remain understandable on typical desktop
and mobile browser viewports.

## Failure behavior

- A malformed record, duplicate choice ID, non-local image path, missing image, or
  ambiguous `realChoiceId` must not become a playable round.
- A failed manifest request or a collection with zero valid rounds must show the
  `Unavailable` state, not an incomplete pair of controls.
- A failed image discovered during display invalidates the current round and must
  yield a clear unavailable-content message rather than allow scoring from it.
