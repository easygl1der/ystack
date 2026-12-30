---
name: y-gate
description: Self-recursive evolution engine. Shift recurring bugs from L7 prose down to L1-L6 gates, prove FAIL on historical bug first, delete prose, and update owner-lexicon.md.
---

# y-gate — Self-Recursive Evolution Engine

Whenever the same mistake happens `>= 2` times, stop adding prompt rules—turn it into a deterministic gate and delete the obsolete prose.

## 1. Shift-Left Remediation Ladder (L7 -> L1–L6)
1. **Reproduce First (Red)**: Write a deterministic check (type, lint, AST rule, test, or script) and **prove it FAILS** on the historical bug or seeded bad input.
2. **Fix & Wire (Green)**: Fix the root cause, wire the check into `pre-push-gate`, `ystack doctor`, or `.ystack/verify-<app>/`, and prove it PASSES.
3. **Delete Replaced Prose (`no-prose`)**: Remove redundant instructions from skills/prompts once enforced by code so Layer 7 stays razor-thin.
4. **Script Repeated Manual Steps**: Any 3+ step manual sequence repeated across tasks becomes a single command in `orca.yaml` or `tools/`.

## 2. Owner Typo & ASR Lexicon (Local / Private)
- Maintain recurring voice/ASR mishearings and personal shorthand in **`.ystack/owner-lexicon.md`** (gitignored, initialized from `templates/owner-lexicon.md`).
- When the same mishearing occurs twice, append a row (`Raw Input | Intended Term | Scope | Confidence | Added`) locally—never commit personal lexicon rows to public repositories.

## 3. Periodic Skill & Budget Evals
- Run `ystack doctor --strict` and `ystack vet .` on every change to keep every core skill `fm <= 260 B`, every rendered skill `fm <= 300 B`, and zero secret/PII leakage.
