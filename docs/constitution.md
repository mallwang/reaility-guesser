# ReAIity Guesser Constitution

## Purpose

Build a small static game that teaches the player to distinguish a real image from an AI-generated image using bundled example pairs that can later be replaced with curated image pairs.

## Product Principles

1. The game must be usable without a hosted service or user account.
2. The gameplay loop must stay simple: choose one image, reveal the answer, earn one point for a correct answer, then continue.
3. The same web assets must work with a local static-file server and on a static website host.
4. Round content must be separate from game behavior so future curated pairs can replace the examples without a UI rewrite.
5. No user choice or score leaves the browser in version one.

## Quality Bar

- Each playable round contains exactly two displayable images and one unambiguous correct answer.
- The game clearly distinguishes unselected, selected, correct, and incorrect states.
- The final score is shown after the last available round.
- The bundled example round manifest and assets make the game playable from a fresh checkout.

## Scope Boundaries for Version One

Included: bundled example assets, a static round manifest, image-pair gameplay, hover feedback, answer reveal, score, final score, and static hosting support.

Excluded: sign-in, leaderboards, remote persistence, multiplayer, difficulty modes, and image-pair collection or import tooling.
