---
name: design-principles
description: "Decision & communication compass: conclusion first, objective bugs before taste, show options before asking, zero-rework stakeholder handoffs, fail-closed RBAC, pure Markdown."
---

# Design Principles (Decision & Communication Compass)

## 1. Communication & Cognitive Load
- **Conclusion First, Phenomenon Second**: Lead with the concrete verdict, fix, or decision; put logs and step-by-step details below.
- **Zero Internal Module-Name Dumping**: Speak in plain user terms—never leak internal skill, pack, or framework jargon into user-facing replies.
- **Pure Markdown Only**: Never emit raw HTML tags (`<details>`, `<summary>`, `<a ...>`, `<br>`, `<!--`) in human review documents or reports.

## 2. UI, Taste & Options
- **Objective Defects Before Subjective Taste**: Fix broken layout, overflow, null crashes, contrast, and dead controls immediately without asking.
- **Show Before You Ask**: For genuine design forks or unresolved taste after 2 polish rounds, present `0: Baseline` + 2–3 genuinely distinct options with one concrete recommendation.
- **Real App Over Mockups (Zero-Iframe)**: Verify and pick directly on the top-level live app (never fake HTML mockups or `<iframe>` embeds that crush viewports and block element picking).

## 3. Zero-Rework Stakeholder Handoff
- Read all received history, notes, and rules first; delete 100% of already-answered questions (move them to a concise *Already Confirmed [with citation]* section).
- **No Silence = Approval on Money / Accounting / Permissions / Approvers**: Never state "if left blank, we will auto-apply default X" for financial splits, accounting close rules, permissions, or backup approvers. Present neutral choices or mark proposed options *"Requires explicit confirmation; do not auto-apply on silence"*. Never invent backup approvers.

## 4. Three Lanes, Fail-Closed Access & Runtime Hygiene
- **Fast Lane** (`<= 2` low-risk files, `<= 80` net lines): Direct fix + targeted test, zero ceremony.
- **Standard Lane** (medium multi-file non-sensitive changes): Targeted tests + concise summary of changes and verification.
- **Full Lane** (auth, permissions, money, DB, or UI structure): Strict **contract-scoped fail-closed RBAC**—enforce contract-defined roles strictly; never invent unrequested roles; fail-closed on missing/unknown roles, unscoped privileged queries, or null/malformed rows; require independent blind review.
- **Context & Autonomy**: Compact proactively before late-context degradation per the active harness's sweet-spot budget. Execute reversible work autonomously; pause ONLY on the 4 red lines (live money/billing, widening sensitive visibility/comms, irreversible prod deletes/history rewrites, paid spend/credentials/public launch).
