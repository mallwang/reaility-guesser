# Data Model: Local Real-Image Game

## Round Manifest

**Location**: `data/rounds.json`

The root value is an ordered array of round records. The array order is the player
sequence for a session.

| Field          | Type   | Rules                                                    |
| -------------- | ------ | -------------------------------------------------------- |
| `id`           | string | Non-empty and unique across the manifest.                |
| `prompt`       | string | Non-empty player-facing comparison prompt.               |
| `choices`      | array  | Exactly two valid [Image Choice](#image-choice) records. |
| `realChoiceId` | string | Matches exactly one `choices[].id` value.                |

## Image Choice

| Field      | Type   | Rules                                            |
| ---------- | ------ | ------------------------------------------------ |
| `id`       | string | Non-empty and unique within its round.           |
| `label`    | string | Non-empty accessible choice label.               |
| `imageSrc` | string | Non-empty local relative asset path.             |
| `alt`      | string | Non-empty alternative text describing the image. |

The image file must be locally bundled and displayable in the browser. A failed
image makes its enclosing round unplayable; if that leaves no playable round, the
application enters the unavailable state.

## Validated Round

The manifest loader converts a valid manifest record to a `ValidatedRound` with the
same fields. It discards records that fail structural validation before the session
starts. No content-specific scoring or UI behavior belongs in this representation.

## Game Session

| Field         | Type               | Rules                                                                |
| ------------- | ------------------ | -------------------------------------------------------------------- |
| `rounds`      | `ValidatedRound[]` | Read-only ordered collection for the current session.                |
| `roundIndex`  | integer            | Index of the current round; within the collection when playable.     |
| `selectionId` | string or null     | Exactly one choice ID after selection; cleared on advance.           |
| `phase`       | enum               | One of `loading`, `choosing`, `revealed`, `complete`, `unavailable`. |
| `score`       | integer            | Starts at zero; increments only once for a correct choice.           |
| `message`     | string or null     | User-facing explanation for unavailable or image-failure states.     |

### State transitions

| Current phase               | Event                                  | Result                                                                         |
| --------------------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| `loading`                   | valid playable rounds available        | `choosing`, `roundIndex = 0`, `score = 0`                                      |
| `loading`                   | no playable rounds or manifest failure | `unavailable` with clear message                                               |
| `choosing`                  | select a current-round choice          | `revealed`; record choice and add one point only when it equals `realChoiceId` |
| `revealed`                  | select a choice                        | No state change                                                                |
| `revealed`                  | advance before last round              | `choosing`; increment index and clear selection                                |
| `revealed`                  | advance after last round               | `complete`; retain final score and completed-round count                       |
| `complete` or `unavailable` | normal game controls                   | No state change                                                                |
