# Validation Guide

## Prerequisites

- Node.js 22 or later
- npm 10 or later

## Run Locally

1. From the repository root, run `npm start`.
2. Open the local URL printed by the server.
3. Confirm the first bundled example pair is visible and both images load.

## Game Validation

1. Hover each choice and confirm it has a visible pre-selection state.
2. Confirm Reveal is unavailable before a choice is selected.
3. Select Image A, change to Image B, and confirm only Image B remains selected.
4. Reveal a correct selection and confirm the correct result, one-point increment, and disabled choices.
5. Advance, reveal an incorrect selection, and confirm the score does not change.
6. Finish the second round and confirm the summary shows the correct score out of 2.
7. Replace the manifest temporarily with an empty `rounds` array and confirm the unavailable-rounds state appears without a browser console error.

## Static Hosting Validation

1. Deploy the repository's static web assets unchanged to a static website host.
2. Open the deployed URL directly, including a fresh browser session.
3. Repeat the game validation steps and confirm the manifest and example images load through relative paths.
