# YStack Falsifiable Insights Ledger

Atomic falsifiable insight cards (`<= 30` active cards). Preserve `refuted` negative results so future agents never rediscover failed ideas; prune `promoted` and `retired` cards via `ystack prune --apply`.

## I1 — Over-Prescription Penalty (Re-Test on Every Model Generation)
- **Status:** active
- **Prediction:** Adding unpruned skills past a razor-thin elemental core degrades blinded quality and inflates uncached input tokens.
- **Causal Why:** Competing procedural rules cause ceremony leakage, extra tool steps, and diluted attention on real user defects.
- **Failure Boundary / Counterexample:** Narrow on-demand reference files loaded only when triggered (`0` always-on bytes) avoid this penalty.
- **Evidence/Repro:** `evals/BENCHMARK-RESULTS.md` 4-arm blinded benchmark: 3 elemental skills (`15.0/20`) beat 13 skills (`10.0/20`) with -23% uncached input tokens and -42% tool steps.

## I2 — Independent Cross-Family Blind Review Catches Self-Blindness
- **Status:** active
- **Prediction:** A single-shot review by a fresh cross-family model catches real P0/P1 edge-case defects missed by the authoring session within `<= 2` rework rounds.
- **Causal Why:** Fresh context without authoring bias exposes unquoted YAML, symlinked CLI argv bugs, clause-boundary leaks, and compound SPDX bypasses.
- **Failure Boundary / Counterexample:** Running blind review before static/unit checks pass wastes tokens on trivial syntax/lint errors.
- **Evidence/Repro:** Independent R1/R2 reviews across v0.1–v2.0 caught concrete P0/P1 counterexamples now locked in `tests/cli.test.mjs`.

## I3 — Refuted: 13-Skill Monolithic Core Pack Improves Quality
- **Status:** refuted
- **Prediction:** Shipping 13 specialized always-on core skills was predicted to outperform a minimal 3-skill pack on realistic multi-scenario tasks.
- **Causal Why:** Refuted empirically — the 13-skill stack finished last (`10.0/20`, behind even the unguided baseline `14.5/20`) due to +66% total input tokens and heavy ceremony leakage.
- **Failure Boundary / Counterexample:** Thin optional routers (`< 250 B` fm) with on-demand `references/` remain viable when opted into per profile.
- **Evidence/Repro:** `evals/BENCHMARK-RESULTS.md` Arm A (`10.0/20`) vs Arm C (`15.0/20`).
