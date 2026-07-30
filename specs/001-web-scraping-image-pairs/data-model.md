# Data Model

## NewsletterIssue

| Field          | Description            | Rules                                                               |
| -------------- | ---------------------- | ------------------------------------------------------------------- |
| `id`           | Local identifier       | Unique                                                              |
| `published_at` | Publication timestamp  | Required; ordered for result lookup                                 |
| `archive_url`  | Source issue URL       | Required; unique                                                    |
| `status`       | Discovery/import state | `discovered`, `imported`, `pending_result`, `rejected`, or `failed` |

## ImagePair

| Field                | Description              | Rules                                       |
| -------------------- | ------------------------ | ------------------------------------------- |
| `id`                 | Local identifier         | Unique                                      |
| `issue_id`           | Source newsletter issue  | Required; one pair per issue in version one |
| `issue_date`         | Date used in asset names | Required; `YYYYMMDD`                        |
| `image_a_path`       | Local path to Image A    | Required for playable pair                  |
| `image_b_path`       | Local path to Image B    | Required for playable pair                  |
| `image_a_source_url` | Original Image A URL     | Required                                    |
| `image_b_source_url` | Original Image B URL     | Required                                    |
| `real_image`         | Correct choice           | Exactly `a` or `b`                          |
| `answer_evidence_id` | Evidence for the answer  | Required for playable pair                  |

## AnswerEvidence

| Field             | Description                       | Rules                        |
| ----------------- | --------------------------------- | ---------------------------- |
| `id`              | Local identifier                  | Unique                       |
| `pair_id`         | Related image pair                | Required; unique             |
| `result_issue_id` | Following issue containing result | Required                     |
| `source_text`     | Exact supporting text             | Required                     |
| `source_url`      | URL to supporting issue           | Required                     |
| `matched_choice`  | Choice supported by evidence      | Must equal pair `real_image` |

## ImportAttempt

| Field          | Description            | Rules                             |
| -------------- | ---------------------- | --------------------------------- |
| `id`           | Local identifier       | Unique                            |
| `started_at`   | Import start time      | Required                          |
| `completed_at` | Import end time        | Required when terminal            |
| `outcome`      | Overall result         | `success`, `partial`, or `failed` |
| `report`       | Human-readable summary | Required                          |

## GameSession

In version one this is in-memory browser state, not a persisted database record.

| Field                | Description           | Rules                                      |
| -------------------- | --------------------- | ------------------------------------------ |
| `round_index`        | Current position      | Starts at 0                                |
| `selected_choice`    | Current selection     | `a`, `b`, or unset before reveal           |
| `resolved_round_ids` | Already scored rounds | Each pair at most once                     |
| `score`              | Correct-answer count  | Increases by one only for a correct reveal |

## Relationships and State

`NewsletterIssue` has zero or one `ImagePair`. An `ImagePair` has exactly one `AnswerEvidence` only when it is playable. A pair moves from `discovered` to `pending_result`, `rejected`, or `playable`; only `playable` pairs are exported.
