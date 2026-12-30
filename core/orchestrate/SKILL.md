---
name: orchestrate
description: "Meta-orchestrator: L0->L1->L2 deterministic-first ladder, single-turn intake with tests first, 6-stage autonomous loop, and 2-round blind review gate."
---

# Orchestrate — Meta-Orchestrator

## Step 0 — Deterministic-First Escalation Ladder (`L0 -> L1 -> L2`)
- **L0 (Default First)**: Deduplication, schema validation, multi-table formulas/lookups, DB constraints, rule scoring, and static gates belong 100% in deterministic code, SQL, or formulas—never gamble with multi-turn agent loops.
- **L1 (Unstructured Source Only)**: Run a single bounded structured extraction on raw prose (emails, PDFs, notes), then immediately validate and deduplicate the output in L0 code.
- **L2 (Last Resort)**: Reserve multi-turn agent orchestration strictly for genuine ambiguity, human-in-the-loop tradeoffs, or cross-system coordination.

## Step 1 — Single-Turn Intake & Acceptance First
- Split multi-topic requests into a numbered `[1]..[N]` ledger with explicit `Done Means` and test commands **before** editing code or spawning builders.
- Inspect real source/state first; execute reversible work autonomously.
- Batch genuine taste or red-line forks once with `0: Baseline` + 2–3 distinct options + 1 concrete recommendation.

## Step 2 — 6-Stage Autonomous Loop
`Intake -> Research -> Test/Slice -> Parallel Build -> Verify -> Blind Review/Ship` (enforcing `review.maxReworkRounds: 2` via `ystack task` + `ystack handoff`).

## On-Demand Delegation Playbook (0 Always-On Bytes)
- Before spawning parallel researchers, disjoint builders, or blind reviewers: read `references/delegation.md`.
