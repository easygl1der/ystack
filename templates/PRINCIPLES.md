# Design Principles

The durable decision rules for this project, in priority order. When two
principles conflict, the earlier one wins. Agents: load this file before
proposing options on any tradeoff. Humans approve changes to this file.

## P1 — Determinism over Agent Memory

**Rule:** When a recurring invariant conflicts with relying on prompt prose, we choose deterministic code (types, lints, tests, or scripts) over adding more prompt rules.
**Because:** Deterministic gates run cheaply and never forget across sessions or model switches.
**Example:** A frontmatter byte budget is enforced by `ystack doctor --strict` instead of a manual checklist.

## P2 — Real Data over Synthetic Placeholders

**Rule:** When verifying UI or workflows conflicts with mocking up standalone demos, we choose running against real app surfaces and representative fixtures over synthetic mockups.
**Because:** Mockups hide layout breaks, real data edge cases, and integration failures.
**Example:** UI options are compared side-by-side on real routes at 1440px, 390px, and 320px viewports.

## P3 — Scoped Simplicity over Premature Abstraction

**Rule:** When a small change conflicts with building a generic framework, we choose the smallest clear implementation over speculative indirection.
**Because:** Premature abstractions slow down iteration and obscure failure modes.
**Example:** Fast Lane fixes touch `<= 2` files without creating `.ystack/` planning folders.

## P4 — Reversible Autonomy over Permission Friction

**Rule:** When reversible local work conflicts with pausing for human confirmation, we choose executing, verifying, and reporting a rollback path over stopping to ask.
**Because:** Owner attention should be reserved for irreversible red lines (billing, data visibility, prod deletes, public launches).
**Example:** Running tests, refactoring, and opening a local commit execute autonomously with exact commit SHA reported.

## P5 — Epistemic Honesty over Optimistic Reporting

**Rule:** When an unverified assumption conflicts with reporting a clean summary, we choose explicitly labeling `Verified`, `Inferred`, or `Unverified` with exact numerator/denominator evidence over hiding gaps.
**Because:** Unverified claims masquerading as passing checks erode trust and force manual spot-checking.
**Example:** Every metric or test count cites the exact command, sample scope, and any remaining failures.

## Changelog

- 2026-12-30 — Initial generic template from YStack.
