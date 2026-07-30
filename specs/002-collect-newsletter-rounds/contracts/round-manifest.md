# Newsletter Round Manifest Contract

`data/rounds.json` is a JSON array of playable rounds. The player loads it as a
local static file. Unresolved, duplicate, incomplete, and failed collection
candidates never appear in this file.

## Newsletter Round Example

```json
{
  "id": "20260730",
  "prompt": "Which image is the unaltered photograph?",
  "choices": [
    {
      "id": "a",
      "label": "Image A",
      "imageSrc": "./assets/rounds/20260730-a.jpg",
      "alt": "Curator-written description of image A"
    },
    {
      "id": "b",
      "label": "Image B",
      "imageSrc": "./assets/rounds/20260730-b.jpg",
      "alt": "Curator-written description of image B"
    }
  ],
  "realChoiceId": "b",
  "provenance": {
    "issue": {
      "date": "2026-07-30",
      "location": "https://example.com/newsletter/2026-07-30"
    },
    "resolution": {
      "date": "2026-07-31",
      "location": "https://example.com/newsletter/2026-07-31"
    }
  },
  "reactions": [
    {
      "text": "I was sure the other one was real.",
      "attribution": "Newsletter reader",
      "sourceIssueDate": "2026-08-01"
    }
  ]
}
```

## Required Core Rules

- Each round has a unique non-empty `id`, non-empty `prompt`, exactly two choices,
  and a `realChoiceId` matching exactly one choice.
- Each choice has a unique non-empty ID, label, local relative `imageSrc`, and
  non-empty alt text.
- Image files are bundled locally. Newsletter collector assets use
  `YYYYMMDD-a.ext` and `YYYYMMDD-b.ext`; their original extension is retained
  where safely known.

## Optional Metadata Rules

- A record without `provenance` or `reactions` remains valid for legacy content.
- A present `provenance` object includes complete source and resolution entries.
  Dates use `YYYY-MM-DD`; resolution must be later than source.
- A present `reactions` array contains at most five valid plain-text entries.
- Invalid optional metadata invalidates its enclosing round; it is not silently
  removed.

## Player Rendering Rules

- Provenance is bundled audit data and is not fetched by the browser.
- Reactions are rendered only after an answer reveal.
- A round with no reactions renders no empty reaction area.
- Reaction text and attribution are inserted as text, never markup.
