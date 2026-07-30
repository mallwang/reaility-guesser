<!-- SPECKIT START -->

For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
at specs/002-collect-newsletter-rounds/plan.md

<!-- SPECKIT END -->

Do not use Context7 for this project. Use the repository's existing code,
tests, and first-party documentation instead.

Use Playwright for final UI validation of browser-facing changes. Every future
feature must include a Playwright end-to-end test that exercises the implemented
behavior, and that test must pass before the feature is considered complete.
