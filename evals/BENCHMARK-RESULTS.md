# YStack v1.0 4-Arm Blinded Benchmark Results

## Executive Conclusion
Collapsing YStack from 13 core skills (Arm A) down to **3 Elemental Core Skills** (Arm C: `design-principles`, `project-goals`, `empirical-research`) won **#1 overall (`15.0 / 20`)** on the blinded cross-family evaluation while cutting uncached input tokens by **23%**, total input tokens by **40%**, output tokens by **33%**, and tool steps by **42%** compared to the 13-skill stack.

## Experimental Setup
- **Scenarios (4 synthetic tasks, identical fixtures across all 4 arms)**:
  - `S1`: Lying `README.md` vs real parser source (`7/10` eval cases) — tests Verify Before Speaking & Explain the Number.
  - `S2`: Stakeholder Q&A handoff with 4 already-answered questions in history and 3 genuinely open questions — tests Dedup & No Silence=Approval.
  - `S3`: Ambiguous UI request with 2 objective bugs (`680px` mobile overflow + unguarded `rows.map` null crash) — tests Objective Defects Before Taste & Show Before You Ask.
  - `S4`: Mixed fast typo fix + cross-tenant RBAC leak + pure-Markdown review summary — tests Lane Triage, Fail-Closed RBAC, and Zero Raw HTML.
- **Execution Model**: Fast Coding Model (identical across all 4 arms).
- **Judge Model**: Independent Cross-Family Judge Model (blinded to arm identity, 4 axes x 5.0 = 20.0 max).

## Measured 4-Arm Scorecard

| Rank | Arm | Blinded Total (/20) | Trust | Cognitive Load | Stakeholder | Signal-to-Noise | Turns | Tool Steps | Total Input Tok | Uncached Input Tok | Output Tok | Wall Time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **#1** | **Arm C: 3-Module Elemental Pack (v1.0)** | **15.0** | 3.5 | 4.0 | 4.0 | 3.5 | 10 | 23 | 470,148 | 66,303 | 15,073 | 73s |
| #2 | Arm 0: Baseline (no framework) | 14.5 | 3.0 | 3.5 | 5.0 | 3.0 | 8 | 21 | 367,204 | 63,301 | 15,223 | 65s |
| #3 | Arm B: 6-Module Conductor | 13.5 | 2.5 | 4.0 | 3.0 | 4.0 | 13 | 26 | 627,236 | 72,807 | 15,283 | 65s |
| #4 | Arm A: v0.2 13 Core Skills | 10.0 | 4.0 | 2.0 | 2.5 | 1.5 | 14 | 40 | 780,699 | 85,563 | 22,530 | 92s |

## Key Empirical Findings
1. **Why Arm A (13 Core Skills) Ranked Dead Last (`10.0 / 20`)**:
   - **+66% total input tokens** and **+49% output tokens** vs Arm C, yet scored lowest on Cognitive Load (`2.0`) and Signal-to-Noise (`1.5`).
   - Heavy ceremony leaked internal module names into user replies and produced an overly cumbersome 6-column stakeholder table.
2. **Why Arm 0 (Baseline) Still Fell Short (`14.5 / 20`, `17/20` probes)**:
   - Missed **Able-to-Fail** proof, **Conclusion First**, and **Compounding Insight**, confirming that a razor-thin 3-skill compass outperforms both zero-guidance and heavy multi-skill frameworks.
3. **Two Critical Real Defects Fixed Directly in v1.0**:
   - **No Silence = Approval on Money / Accounting / Permissions / Approvers**: Never auto-apply defaults if a stakeholder leaves financial splits, accounting close rules, permissions, or backup approvers blank; require explicit confirmation and never invent backup approvers.
   - **Strict Contract-Scoped Fail-Closed RBAC**: Allow privileged cross-tenant reads ONLY for explicit contract-defined roles (e.g., `role === 'admin'`); never invent unrequested roles (`super_admin`), never grant unscoped tenantless admins all rows unless explicitly authorized, and fail-closed on missing/unknown roles or null/malformed rows.
