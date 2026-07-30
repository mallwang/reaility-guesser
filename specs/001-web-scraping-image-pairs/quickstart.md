# Validation Guide

## Prerequisites

- A local static-file server or browser setup that can load the game and its JSON manifest.
- A test manifest with at least two valid local image pairs.
- Saved HTML fixtures representing: a valid Games section, a following issue with an explicit result, a missing-result issue, and an ambiguous-result issue.
- Permission to retrieve any live The Deep View pages used for manual import validation.

## Game Validation

1. Start the local static game with a two-round test manifest.
2. Verify Image A and Image B render side by side and each gets visual hover feedback.
3. Select a choice and confirm reveal remains unavailable until the choice exists, then becomes available.
4. Reveal a correct answer and verify the correct state, one-point increment, and disabled choices.
5. Advance, reveal an incorrect answer, and verify the score does not change.
6. Finish the second round and verify the summary reads 1 out of 2.

## Importer Validation

1. Run extraction against the valid saved fixtures and confirm a pair is stored with `YYYYMMDD-a` and `YYYYMMDD-b` assets plus answer evidence from the following fixture.
2. Run extraction against the missing-result fixture and confirm the issue is pending or skipped, absent from the manifest, and does not create playable assets.
3. Run extraction against the ambiguous-result fixture and confirm it is rejected with a report entry, absent from the manifest.
4. Run the same valid fixture twice and confirm no duplicate database rows, assets, or manifest rounds are created.
5. After a manual terms and robots review, run a small live import and inspect every accepted pair and answer before gameplay testing.
