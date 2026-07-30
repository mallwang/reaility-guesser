<!--
Sync Impact Report
- Version change: unversioned template -> 1.0.0
- Modified principles: template placeholders -> Static-Only Play; Simple Game Loop;
	Hosting Parity; Content-Behavior Separation; Local-Only Player Data
- Added sections: Product Constraints; Delivery Workflow; Governance
- Removed sections: placeholder-only template guidance
- Templates: .specify/templates/plan-template.md, .specify/templates/spec-template.md,
	and .specify/templates/tasks-template.md reviewed; no updates required.
- Command templates: .specify/templates/commands/ is not present.
- Runtime guidance: README.md updated to remove archived-feature links.
- Follow-up TODOs: none.
-->

# ReAIity Guesser Constitution

## Core Principles

### I. Static-Only Play

The game MUST run from locally served static assets or unchanged static hosting. It
MUST NOT require a hosted service, user account, backend, database, credentials, or
runtime environment configuration. This keeps the game portable and usable from a
fresh checkout.

### II. Simple Game Loop

Each round MUST let a player choose one image, explicitly reveal the answer, award
one point only for a correct choice, and continue to the next round. New features
MUST preserve this understandable sequence unless the constitution is amended.

### III. Hosting Parity

The same web assets MUST work through the documented local static-file server and
when deployed unchanged to a static website host. Plans and validation steps MUST
cover both environments.

### IV. Content-Behavior Separation

Round content MUST remain separate from gameplay behavior so curated image pairs can
be replaced or extended without rewriting the user interface or scoring logic.

### V. Local-Only Player Data

Version-one player selections and scores MUST remain in the browser and MUST NOT be
transmitted, persisted remotely, or shared with other players.

## Product Constraints

Each playable round MUST contain exactly two displayable images and one unambiguous
correct answer. The interface MUST distinguish unselected, selected, correct, and
incorrect states, and it MUST show the final score after the final available round.
Bundled example assets and a round manifest MUST make the game playable from a fresh
checkout.

Version one includes bundled example assets, a static round manifest, image-pair
gameplay, hover feedback, answer reveal, scoring, a final score, and static hosting
support. It excludes sign-in, leaderboards, remote persistence, multiplayer,
difficulty modes, and image-pair collection or import tooling.

## Delivery Workflow

Every feature plan MUST pass the Constitution Check before research and again after
design. Feature specifications MUST state measurable outcomes and bounded scope.
Implementation tasks MUST preserve independent testability for user stories, and
validation MUST demonstrate the local-server and static-hosting behaviors required by
this constitution.

## Governance

This constitution supersedes conflicting project practices. Each specification, plan,
task list, and implementation review MUST verify compliance with the Core Principles
and Product Constraints. Amendments require a documented rationale, a semantic version
bump, and updates to affected templates or guidance in the same change.

Versioning follows semantic versioning: MAJOR for incompatible principle removals or
redefinitions, MINOR for new or materially expanded principles, and PATCH for
clarifications that do not change governance. The current version establishes the
first concrete governed constitution from the initialized template.

**Version**: 1.0.0 | **Ratified**: 2026-07-30 | **Last Amended**: 2026-07-30
