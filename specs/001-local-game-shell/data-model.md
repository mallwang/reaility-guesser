# Data Model

## RoundManifest

| Field     | Description             | Rules                        |
| --------- | ----------------------- | ---------------------------- |
| `version` | Manifest format version | Required positive integer    |
| `rounds`  | Ordered playable rounds | Required array; may be empty |

## GameRound

| Field       | Description                   | Rules                                   |
| ----------- | ----------------------------- | --------------------------------------- |
| `id`        | Stable local round identifier | Required and unique within the manifest |
| `imageA`    | Relative path to Image A      | Required readable bundled asset         |
| `imageB`    | Relative path to Image B      | Required readable bundled asset         |
| `realImage` | Correct choice                | Exactly `a` or `b`                      |

## GameSession

Game session state is kept in memory and is reset on page reload.

| Field              | Description                  | Rules                                          |
| ------------------ | ---------------------------- | ---------------------------------------------- |
| `roundIndex`       | Index of the displayed round | Starts at 0                                    |
| `selectedChoice`   | Current pending selection    | `a`, `b`, or unset before reveal               |
| `resolvedRoundIds` | Rounds already revealed      | A round appears at most once                   |
| `score`            | Correct-answer count         | Increases once for each correct resolved round |

## State Transitions

An available round begins unanswered. Selecting A or B replaces any prior pending selection. Revealing is permitted only with a selection; it resolves and locks the round. A resolved non-final round advances to the next unanswered round. Resolving the final round transitions the session to the summary.
