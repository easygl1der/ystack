---
name: y-swarm
description: Orchestrate parallel workers and cross-model verification: Warm Worker reuse vs fresh spawn, explicit model tiers, <=60-line specs, <=6 disjoint slices, <3 KB handoffs.
---

# y-swarm — High-Speed Multi-Agent & Cross-Model Verification

Maximize throughput without context bloat or single-model blind spots.

## 1. Warm Worker Reuse vs Fresh Spawn
- **Reuse a Warm Worker** for rapid iterative edits on the same module or UI Annotate loop.
- **Always Spawn Fresh** for: (a) a new unrelated task, (b) blind verification/review, (c) divergent `y-options` variants, or (d) any `model=` drift (never switch models mid-session silently).

## 2. Model-Tier Ladder & Spec Discipline
- **Never use `inherit`** under a high-tier parent; explicitly pin the worker model tier to match task difficulty (fast tier for bounded edits/lookups, standard tier for coding, high tier for architecture/security).
- Keep every dispatch spec **`<= 60` lines** with explicit **Done Means** and **Timebox**.
- Fan out **at most `<= 6` parallel workers** on strictly **disjoint write slices** (no two workers editing the same file).
- Keep cross-harness handoffs **`< 3 KB`** (`state.json` + `01-brief.md` + `decision.md` + paths) and enable 40% auto-compact so workers stay sharp.

## 3. Cross-Model Mutual Verification
- Never let the same model family self-certify high-risk work. Pair a Builder (e.g., Gemini) with an independent Verifier from another model family (e.g., Codex or Claude) in a fresh context.
- Route adversarial security probes to non-refusing review models.
- Enforce a **2–4 round convergence cap**: if unresolved after round 4, stop and escalate the exact diff + failing proof.
