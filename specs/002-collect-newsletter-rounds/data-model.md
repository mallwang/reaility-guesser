# Data Model: Collect Newsletter Rounds

## Playable Round

Existing required fields remain unchanged: `id`, `prompt`, two `choices`, and
`realChoiceId`. `realChoiceId` is the sole scoring and verified-answer field.

New newsletter rounds use the source issue date as `id` (`YYYYMMDD`), choice IDs
`a` and `b`, and image paths `./assets/rounds/YYYYMMDD-a.ext` and
`./assets/rounds/YYYYMMDD-b.ext`. Existing example rounds are valid without the
optional fields below.

## Provenance

`provenance` is optional for backwards compatibility. When present, it is complete:

| Field                 | Type   | Validation                                              |
| --------------------- | ------ | ------------------------------------------------------- |
| `issue.date`          | string | Valid `YYYY-MM-DD` publication date                     |
| `issue.location`      | string | Non-empty HTTPS source URL or stable archive identifier |
| `resolution.date`     | string | Valid `YYYY-MM-DD`, later than `issue.date`             |
| `resolution.location` | string | Non-empty HTTPS source URL or stable archive identifier |

The location fields are audit metadata, never player-time fetch targets.

## Reader Reaction

`reactions` is optional. When present, it is an array of zero to five approved
entries. Each entry has:

| Field             | Type   | Validation                                             |
| ----------------- | ------ | ------------------------------------------------------ |
| `text`            | string | Non-empty plain text, trimmed, publication appropriate |
| `sourceIssueDate` | string | Valid `YYYY-MM-DD` publication date                    |
| `attribution`     | string | Optional non-empty public display attribution          |

Reaction content excludes contact details, sensitive personal data, abusive
content, and inferred identities. It is rendered with `textContent`, never HTML.

## Collector Entities

| Entity            | Purpose                                  | Persistent Result                                                 |
| ----------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| Newsletter Issue  | A dated source or resolution issue       | Provenance entry and report record                                |
| Collected Pair    | Candidate two-image Games section        | Two local assets and a manifest record only after resolution      |
| Round Resolution  | Evidence mapping an answer to `a` or `b` | `realChoiceId` plus provenance resolution                         |
| Collection Report | Per-run curator outcome                  | JSON stdout and optional local report file, excluded from `dist/` |

## States

```text
discovered -> skipped (no Games section, incomplete pair, ambiguous pair, failure)
discovered -> duplicate (no writes unless exact --replace date)
discovered -> unresolved (report only)
discovered -> validated assets -> resolved -> committed playable round
```

A player round retains the existing `choosing -> revealed -> choosing|complete`
state machine. Reactions are a render concern available only in `revealed`; they
do not affect session state, score, or progression.
