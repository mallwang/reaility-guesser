# Round Manifest Contract

The static game consumes `data/rounds.json`. The importer is the only writer. The file contains only complete, validated rounds and must never expose importer failure details or source credentials.

```json
{
  "generatedAt": "2026-07-30T12:00:00Z",
  "rounds": [
    {
      "id": "20260730",
      "issueDate": "20260730",
      "imageA": "assets/20260730-a.jpg",
      "imageB": "assets/20260730-b.jpg",
      "realImage": "a"
    }
  ]
}
```

## Validation Rules

- `rounds` is an array ordered deterministically by issue date, oldest first.
- Each `id` and `issueDate` is unique within the manifest.
- `issueDate` matches `^[0-9]{8}$`.
- `imageA` ends with `-a.<extension>` and `imageB` ends with `-b.<extension>`, both using the same issue date.
- Both image paths must point to readable local files before the manifest is published.
- `realImage` is exactly `a` or `b`.
- An empty `rounds` array is valid and must cause the game to show an unavailable-rounds state rather than an error.

## Game UI Contract

- Before reveal: both image choices are interactive, hoverable, and one choice may be selected.
- After reveal: choice interaction is disabled, the real image is marked correct, and the selected wrong image is marked incorrect.
- The reveal action is disabled until selection and disabled after resolution.
- The next action is enabled only after reveal, except after the final round, where it becomes a finish action.
