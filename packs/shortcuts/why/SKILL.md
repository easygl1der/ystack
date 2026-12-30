---
name: why
description: "Explain design rationale, tradeoffs, regressions, and historical decisions with cited commits, principles, or benchmark evidence."
---

# Why

Answer why a design or constraint exists using primary historical evidence.

## Protocol
1. **Check Primary Sources**: Inspect `git log`, `PRINCIPLES.md`, `GOALS.md`, `docs/research/`, and relevant tests/benchmarks.
2. **Name the Tradeoff**: State what was chosen, what alternative was rejected, and what failure mode drove the decision.
3. **Flag Expiry Conditions**: Note what would invalidate this decision (e.g., new model capability, changed scale, deleted dependency).
4. **Never Invent Rationale**: If history does not explain a choice, mark it `Unverified` instead of rationalizing after the fact.
