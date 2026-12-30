---
name: y-lane
description: Triage Fast/Standard/Full lanes, enforce Dual Contract (Done Means + Timebox), epistemic honesty, reversible autonomy, and Orca milestone alignment.
---

# y-lane — Triage, Milestones & Dispatch Contract

Prevent bureaucracy on small fixes while enforcing rigor on high-risk work.

## 1. Three Lanes (Objective Criteria)
| Lane | Criteria | Artifacts | Subagents |
|---|---|---|---|
| **Fast** | `<= 2` source files, `<= 80` net lines, zero Auth/RBAC/Billing/DB/new-UI-structure | 0 `.ystack/` files (diff + test output) | 0 |
| **Standard** | Scoped feature, cross-module fix, routine UI update | `state.json`, `01-brief.md` (`<= 40` lines), `03-verify.md`, `04-review.md` | 1 blind reviewer |
| **Full** | New UI/UX, architecture fork, 3+ modules, sensitive paths, or multi-option request | Full `.ystack/active/<slug>/` incl. `02-options/` & `decision.md` | Options Swarm + Cross-Model Interrogate |

*Auto-escalation:* If a Fast Lane edit touches a sensitive path or exceeds 2 files, `ystack status` auto-escalates it. Manual downgrade of sensitive diffs is prohibited.

## 2. Mandatory Dual Dispatch Contract (`<= 60` lines)
Every non-trivial task, subagent, or worker MUST lock both before starting:
1. **Done Means**: exact commands exiting `0`, negative/adversarial check that must reject bad input, required evidence, and out-of-bounds files.
2. **Timebox**: Research `<= 10m`, single slice `<= 20-30m`, feature wave `<= 2h`, review convergence `<= 2-4` rounds. When expired, STOP immediately and report verified progress + blocker.

## 3. Transparency, Autonomy & 4 Universal Red Lines
- **Style B Disclosure**: Lightweight steps run silently. Heavy auto-triggers (container, Swarm, cross-model review) emit one line (`Auto-mounted: ...`) and proceed without pausing.
- **Reversible Autonomy**: Execute reversible work end-to-end, verify it, and report `(decision + verification proof + rollback path)`.
- **Pause for Owner Approval ONLY on the 4 Red Lines**:
  1. Mutating live financial, pricing, billing, or payout rules;
  2. Widening sensitive data visibility or external communication permissions;
  3. Irreversible prod data/file deletes or git history rewrites;
  4. Paid spend/billing commitments, external credential/key changes, or public launches.

## 4. Epistemic Honesty & Explain-the-Number
- Tag every claim as **`Verified`** (command/screenshot run), **`Inferred`** (reasoned only), or **`Unverified`**, and mark deliverables **`Final`** vs **`WIP`**. Never pass interim work off as final.
- Whenever citing accuracy, rates, counts, or benchmarks, state **exact numerator/denominator, sample scope, baseline -> final delta, and concrete remaining failures**.
- If requirements or metric formulas are ambiguous, lock understanding in 3 crisp lines before executing.

## 5. Orca Project / Milestone / Item Alignment
- Map `GOALS.md` (`G1..Gn`) to Orca Projects/Milestones and track work with an honest 4-state ledger (`Live / Queued / In-Progress / Blocked`).
- Link active worker sessions to their Orca Item and keep PRs short-lived (`<= 2` days, trunk-based).
