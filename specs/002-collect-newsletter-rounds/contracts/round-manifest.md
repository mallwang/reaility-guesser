# Newsletter Round Manifest Contract

`data/rounds.json` is a JSON array of playable rounds. The player loads it as a
local static file. Skipped, duplicate, and failed collection candidates never
appear in this file.

## Newsletter Round Example

```json
{
  "id": "20260730",
  "prompt": "Which image is real?",
  "choices": [
    {
      "id": "real",
      "label": "Image A",
      "imageSrc": "./assets/rounds/20260730-real.png",
      "alt": "Curator-written description of the real image"
    },
    {
      "id": "fake",
      "label": "Image B",
      "imageSrc": "./assets/rounds/20260730-fake.png",
      "alt": "Curator-written description of the AI-generated image"
    }
  ],
  "realChoiceId": "real",
  "provenance": {
    "issue": {
      "date": "2026-07-30",
      "location": "https://www.thedeepview.com/newsletter/example-issue"
    }
  }
}
```

## Required Core Rules

- Each round has a unique non-empty `id`, non-empty `prompt`, exactly two choices,
  and a `realChoiceId` matching exactly one choice.
- Each choice has a unique non-empty ID, label, local relative `imageSrc`, and
  non-empty alt text.
- Newsletter choices use IDs `real` and `fake`; `realChoiceId` is explicitly
  `real`, rather than inferred by the player from an asset name.
- Image files are bundled locally. Newsletter collector assets use
  `YYYYMMDD-real.ext` and `YYYYMMDD-fake.ext`; their original extension is retained
  where safely known.

## Optional Metadata Rules

- A record without `provenance` remains valid for legacy content.
- A present `provenance` object includes one complete `issue` entry with a valid
  `YYYY-MM-DD` date and a non-empty HTTPS source URL or stable archive identifier.
- Invalid optional metadata invalidates its enclosing round; it is not silently
  removed.

## Player Rendering Rules

- Provenance is bundled audit data and is not fetched by the browser.
- The player uses `realChoiceId` to reveal the answer and does not derive it from
  image filenames.
