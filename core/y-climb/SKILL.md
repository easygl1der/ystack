---
name: y-climb
description: Controlled hill-climbing and experiment harness. Freeze eval set, log 1-hypothesis rounds in experiments.tsv, auto-pivot after 2 flat rounds, deliver 1 final ledger.
---

# y-climb — Hill-Climbing & Controlled Experiment Harness

Optimize for **Total Cost-to-Truth** and **Zero Flip-Flop Credibility**: never claim an improvement without a reproducible before->after run.

## Protocol
1. **Freeze Eval Set & Round 0 Baseline (Verify Before Speaking)**:
   - Lock a golden/holdout evaluation set, exact metric formula (`numerator / denominator`), and non-negotiable guardrails (latency, regressions, zero-leak).
   - Run **Round 0** unmodified and log the exact baseline into `.ystack/experiments.tsv` (from `templates/experiments.tsv`). Never cite a baseline from memory.
2. **One-Hypothesis Controlled Rounds**:
   - Change **one clear variable** per round.
   - Group failures into concrete **error buckets** and target the largest bucket first.
   - Log every round: `round | hypothesis | change_ref | metric_num | metric_den | metric_value | guardrail_status | verdict (keep/revert) | remaining_failure_bucket`.
   - Revert immediately if the metric drops or any guardrail fails.
3. **Auto-Pivot Circuit Breaker**:
   - If **2 consecutive rounds** are flat or regress, STOP tweaking the same approach. Re-examine the top error bucket and pivot architecture, data representation, or decomposition.
4. **Deliver ONE Complete Micro-Evidence Ledger**:
   - Never report "improved to 100%" bare or force the owner to spot-check opaque numbers.
   - Include: `numerator/denominator`, sample scope, executed command/source, baseline -> round curve -> final delta, guardrail status, kept change refs, and uncovered edge cases / remaining failures.
   - Mark status explicitly **`Final`** or **`WIP`** (and tag any unchecked slice **`Unverified`** with its next verification step).
