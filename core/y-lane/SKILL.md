---
name: y-lane
description: Triage Fast/Standard/Full lanes, enforce Dual Contract (Done Means + Timebox), First-Pass Trust, numbered decomposition, reversible autonomy, and Orca milestones.
---

# y-lane — Triage, Milestones & Dispatch Contract

Optimize for **Total Cost-to-Truth** (fewer rework rounds = real token savings) and **Zero Flip-Flop Credibility**.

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

## 3. First-Pass Trust, Zero Flip-Flop & Micro-Evidence Pack
- **Verify Before Speaking**: Never guess codebase state, metrics, or prior stakeholder answers from memory; read real source BEFORE answering so you never claim "X is true" in Turn 1 and backtrack in Turn 2.
- **Micro-Evidence Pack**: Never report "improved to 100%" or "fixed" bare; attach `numerator/denominator + sample scope + executed command/source + uncovered edge cases`.
- **Explicit Uncertainty > Confident Guess**: Tag claims **`Verified`**, **`Inferred`**, or **`Unverified`** (with exact next verification step), and mark deliverables **`Final`** vs **`WIP`**. Never pass interim work off as final.

## 4. Multi-Topic Decomposition & Compounding Insights
- Never ask the owner to split multi-topic voice/text streams: automatically decompose into a numbered ledger **`[1] / [2] / [3] / [4] / [5]`** with honest status per item (0 dropped points).
- End every substantive delivery or milestone with **1–2 crisp compounding Insights** (naming the exact industry concept, higher-leverage framing, or reusable workflow shortcut).

## 5. Reversible Autonomy, 4 Red Lines & Orca Milestones
- **Style B Disclosure**: Heavy auto-triggers emit one line (`Auto-mounted: ...`) and proceed without pausing.
- **Reversible Autonomy**: Execute reversible work end-to-end, verify, and report `(decision + verification proof + rollback path)`.
- **Pause ONLY on the 4 Universal Red Lines**: (1) live financial/pricing/billing/payout rules; (2) widening sensitive data visibility or external comms; (3) irreversible prod deletes or git history rewrites; (4) paid spend, external credentials/keys, or public launches.
- Map `GOALS.md` (`G1..Gn`) to Orca Projects/Milestones/Items with an honest 4-state ledger (`Live / Queued / In-Progress / Blocked`).
