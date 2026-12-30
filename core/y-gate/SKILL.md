---
name: y-gate
description: Self-recursive evolution and 3-track self-updating loop: L7->L1-L6 gates, local owner-lexicon.md, and clean PR rollout to easygl1der/ystack via ystack sync.
---

# y-gate — Self-Recursive Evolution & 3-Track Self-Updating Loop

Whenever the same mistake or manual workflow repeats `>= 2` times, stop adding prompt prose—upgrade the deterministic system.

## 3-Track Self-Update Cycle
1. **Track 1 — Recurring Bug (`>= 2`) -> Poteto L1–L6 Gate**:
   - **Reproduce First (Red)**: Write a deterministic check (type, lint, AST rule, test, or guard) and **prove it FAILS** on the historical bug or seeded bad input.
   - **Fix & Wire (Green)**: Fix the root cause, wire into `pre-push-gate`, `ystack doctor`, or `.ystack/verify-<app>/`, and prove it PASSES.
   - **Delete Replaced Prose (`no-prose`)**: Remove redundant instructions from Layer 7 skills once enforced by code.
   - **Script Repeated Steps**: Any 3+ step manual sequence repeated across tasks becomes a single command in `orca.yaml` or `tools/`.
2. **Track 2 — Recurring ASR / Typo -> Local Private Lexicon**:
   - Append recurring mishearings and shorthand to **`.ystack/owner-lexicon.md`** (gitignored, initialized from `templates/owner-lexicon.md`) so every Orca harness adapts cleanly without polluting public repos.
3. **Track 3 — Validated Workflow Upgrade -> Upstream PR & Fleet Rollout**:
   - Trial the workflow improvement locally in a real project -> open a clean public PR to `easygl1der/ystack` passing `ystack doctor --strict`, `ystack vet .`, zero-leak scan, and independent blind review -> run `ystack sync` to roll out to all Orca harnesses.
