---
name: generate-pr
description: Generate a conventional-commit PR title and copy-paste-ready markdown PR description from the current branch's diff against main. Use when asked to "generate a PR description", "write a pull request", "create PR title", or "draft PR".
---

# Generate Pull Request Description

Produces a conventional-commit PR title and a structured markdown PR description by analysing the diff of the current branch against `main`.

## Steps

### 1. Gather git context

Run these commands (they are fast and safe):

```bash
git log main...HEAD --oneline
git diff main...HEAD --stat
git diff main...HEAD
```

Use the log to understand the sequence of commits and spot the overall intent.
Use the stat to identify which packages/directories changed.
Use the full diff to understand what specifically changed in each file.

### 2. Produce the PR title

Format: `<type>(<scope>): <short imperative summary>`

**Type** - pick one:

- `feat` - new user-visible behaviour
- `fix` - bug fix
- `refactor` - no behaviour change
- `test` - tests only
- `docs` - documentation / spec files only
- `chore` - tooling, config, deps
- `ci` - CI / build pipeline

**Scope** - the tightest meaningful grouping, e.g. an application layer (`game`, `ui`, `manifest`, `assets`) or a cross-cutting concern (`validation`, `styles`). Omit if the change is truly repo-wide.

**Summary** - imperative mood, <=60 chars, no period. Describes the _what_ a developer cares about, not an implementation detail.

Example: `feat(game): reveal the selected image after each guess`

### 3. Produce the PR description

Output **only** the markdown block below - no preamble, no explanation. The user will copy-paste it directly into GitHub.

Follow this structure exactly:

```markdown
## Summary

- <bullet 1 - user-visible behaviour or high-level change>
- <bullet 2>
- <bullet 3, if applicable>

## What changed

**<Layer name>** (`<path if applicable>`)

- `<file or symbol>`: <one-line description of the change>
- ...

**<Next package or layer>**

- ...
```

**Rules for Summary bullets:**

- 2-4 bullets maximum
- Each bullet covers one coherent user-facing or architectural change
- Mention concrete artefacts (field names, enum values, endpoints) when they fit in one line
- Write in present tense ("Adds X", "Normalises Y", "Migrates Z automatically")

**Rules for What changed sections:**

- Group by architectural layer (Game Logic, UI, Content, Styles, Specs, CI, ...)
- Include the repository path in parentheses only when it adds clarity
- List only files/symbols that are non-trivially changed - skip generated lock files, minor formatting
- Each bullet: backtick the filename or symbol, colon, plain-English change
- Keep spec/docs files in their own section (e.g. **Specs**) so reviewers can skip them

### 4. Output format

Wrap the entire output in a single triple-backtick code fence so the user can copy raw markdown and paste it directly into GitHub's PR form. The fence itself must not have a language tag. Print the title on its own line inside the fence, then a blank line, then the markdown description. Example:

````
```
feat(game): reveal the selected image after each guess

## Summary

- Reveals the selected image and marks the correct answer after each guess
- Tracks the player's score and advances through the local round manifest
- Adds responsive result states for the final score and unavailable round data

## What changed

**Game Logic** (`src/`)
- `game.js`: adds selection, reveal, scoring, and round-progression state transitions
- `manifest.js`: validates local round data before creating playable rounds

**UI** (`src/`)
- `app.js`: renders loading, playable, unavailable, and completed game states
- `index.html`: provides semantic controls and regions for the game interface

**Content**
- `data/rounds.json`: optionally defines curator-local rounds, image paths, and correct-answer IDs
- `assets/rounds/`: holds gitignored curator-local image pairs

**Styles**
- `styles.css`: adds responsive gameplay, result, and completion layouts

**Specs**
- `specs/001-local-real-image-game/`: adds the feature specification, plan, task list, manifest contract, and quickstart
```
````

## Notes

- Ignore commits whose messages start with `[Spec Kit]` or `docs(spec-kit):` when deriving the PR title - those are housekeeping commits added by tooling.
- If the diff contains only spec/docs changes, use type `docs` and scope `specs`.
- Do not include a "Test plan" section - the project's CI covers that.
