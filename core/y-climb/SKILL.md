---
name: y-climb
description: Controlled hill-climbing and experiment harness. Freeze eval set, log 1-hypothesis rounds in experiments.tsv, auto-pivot after 2 flat rounds, deliver 1 final ledger.
---

# y-climb — Hill-Climbing & Controlled Experiment Harness

Use when optimizing accuracy, extraction quality, latency, pass rates, or benchmark scores so improvements are real and auditable.

## Protocol
1. **Freeze Eval Set & Round 0 Baseline**:
   - Lock a golden/holdout evaluation set, exact metric formula (numerator/denominator), and non-negotiable guardrails (e.g., latency, regressions, zero-leak).
   - Run **Round 0** unmodified and log the exact baseline into `.ystack/experiments.tsv` (copied from `templates/experiments.tsv`).
2. **One-Hypothesis Controlled Rounds**:
   - Change **one clear variable** per round.
   - Group failures into concrete **error buckets** and target the largest bucket first.
   - Log every round: `round | hypothesis | change_ref | metric_num | metric_den | metric_value | guardrail_status | verdict (keep/revert) | remaining_failure_bucket`.
   - Revert immediately if the metric drops or any guardrail fails.
3. **Auto-Pivot Circuit Breaker**:
   - If **2 consecutive rounds** are flat or regress, STOP tweaking the same approach. Re-examine the top error bucket and pivot architecture, data representation, or decomposition.
4. **Deliver ONE Complete Final Ledger**:
   - Never force the owner to spot-check opaque percentages.
   - Report: exact numerator/denominator (`X / N`), baseline -> round curve -> final delta, guardrail status, commit/change refs kept, and concrete remaining failure examples.
   - Mark status explicitly as **`Final`** (all rounds complete) or **`WIP`** (timebox hit).
