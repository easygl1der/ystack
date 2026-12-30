# YStack Compounding Insights Ledger

Atomic 3-line insight cards (`<= 30` active cards). Keep ONLY insights not yet 100% automated by deterministic L1–L6 code; once fully enforced by a code gate, mark `promoted` and prune via `ystack prune --apply`.

## I1 — Over-Prescription Penalty (Re-Test on Every Model Generation)
- **Status:** active
- **Insight:** Adding more skills can actively degrade real blinded quality while inflating tokens; 3 elemental skills beat 13 skills (`15.0/20` vs `10.0/20`, -23% uncached input tokens, -42% tool steps).
- **Evidence:** `evals/BENCHMARK-RESULTS.md` 4-arm blinded benchmark across S1–S4.
- **Promotion Target:** Quarterly blinded baseline-vs-elemental re-evaluation via `templates/renewal-checklist.md` (not yet fully automated without an LLM judge).

## I2 — Independent Cross-Family Blind Review Catches Self-Blindness
- **Status:** active
- **Insight:** A single-shot review by a fresh cross-family model consistently uncovers edge-case spec/security flaws (e.g., symlinked CLI invocation, clause-boundary probe leaks, chained symlink cleanup) that the authoring session misses.
- **Evidence:** R1/R2 independent blind reviews across v0.1, v1.0, and v1.1 caught real P0/P1 defects before merge.
- **Promotion Target:** Keep as L7 review discipline (`<= 2` rework rounds) while continuing to promote each discovered class into deterministic `tests/*.test.mjs` and `ystack doctor`/`prune` gates.
