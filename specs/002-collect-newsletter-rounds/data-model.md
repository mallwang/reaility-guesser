# Data Model: Collect Newsletter Rounds

## Playable Round

Existing required fields remain unchanged: `id`, `prompt`, two `choices`, and
`realChoiceId`. `realChoiceId` is the sole scoring and verified-answer field.

New newsletter rounds use the archive issue date as `id` (`YYYYMMDD`), choice IDs
`real` and `fake`, and image paths `./assets/rounds/YYYYMMDD-real.ext` and
`./assets/rounds/YYYYMMDD-fake.ext`. The collector determines these IDs from the
same issue's `Real.png` and `Fake.png` labels, then stores
`realChoiceId: "real"` explicitly. Existing example rounds remain valid.

## Provenance

`provenance` is optional for backwards compatibility. When present, it records
the collected newsletter issue only:

| Field            | Type   | Validation                                             |
| ---------------- | ------ | ------------------------------------------------------ |
| `issue.date`     | string | Valid `YYYY-MM-DD` publication date                    |
| `issue.location` | string | Non-empty HTTPS issue URL or stable archive identifier |

The location field is bundled audit metadata, never a player-time fetch target.

## Collector Entities

| Entity            | Purpose                              | Persistent Result                                                 |
| ----------------- | ------------------------------------ | ----------------------------------------------------------------- |
| Archive Entry     | Dated archive listing and issue URL  | Issue selection input                                             |
| Newsletter Issue  | Dated source issue                   | Provenance and report record                                      |
| Collected Pair    | One `Real.png`/`Fake.png` Games pair | Two local assets and a playable manifest record                   |
| Collection Report | Per-run curator outcome              | JSON stdout and optional local report file, excluded from `dist/` |

## States

```text
discovered -> skipped (no Games section, missing label, repeated label, failure)
discovered -> duplicate (no writes unless exact --replace date)
discovered -> validated assets -> committed playable round
```

A player round retains the existing `choosing -> revealed -> choosing|complete`
state machine. The collector does not change player state or UI behavior.
