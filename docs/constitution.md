# ReAIity Guesser Constitution

## Purpose

Build a small, local-first game that teaches the player to distinguish a real image from an AI-generated image using image pairs sourced from The Deep View newsletter.

## Product Principles

1. The game must be usable without a hosted service or user account.
2. The gameplay loop must stay simple: choose one image, reveal the answer, earn one point for a correct answer, then continue.
3. Source data must remain traceable to its newsletter issue and original image URLs.
4. Collection and game play are separate concerns: a failed import must not prevent already imported rounds from being played.
5. The collector must respect the publisher's terms, robots directives, and rate limits. It must not bypass access controls.
6. Imported assets and their answer keys are local project data. No user choice or score leaves the local machine in version one.

## Quality Bar

- Each playable round contains exactly two displayable images and one unambiguous correct answer.
- The game clearly distinguishes unselected, selected, correct, and incorrect states.
- The final score is shown after the last available round.
- Import validation reports incomplete or ambiguous newsletter data rather than creating a broken round.

## Scope Boundaries for Version One

Included: local data import, local asset storage, image-pair gameplay, hover feedback, answer reveal, score, and final score.

Excluded: sign-in, leaderboards, remote persistence, multiplayer, difficulty modes, and automatic scheduled imports.