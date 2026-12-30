---
name: no-prose
description: "Audit agent prose, replace enforceable rules with deterministic L1-L6 code/tests/lints, and delete redundant instructions."
---

# No-Prose

Shrink Layer 7 prompt prose by pushing every enforceable rule down into deterministic code.

## Protocol
1. **Find Enforceable Prose**: Identify any rule in skills or docs that can be checked mechanically (schema, budget, boundary, security invariant).
2. **Build & Prove Able-to-Fail**: Implement the deterministic check (type, lint, test, or CLI gate) and prove it FAILS on a broken fixture first.
3. **Wire into Automated Gates**: Attach the check to `node --test`, `ystack doctor --strict`, `ystack prune --strict`, or CI.
4. **Delete Replaced Prose**: Remove the redundant prompt wording so always-on context stays lean and never drifts from code.
