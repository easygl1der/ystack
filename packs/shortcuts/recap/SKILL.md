---
name: recap
description: "Summarize recent work from verified Git/PRs, items, chats, and live state: shipped outcomes, active tracks, and items waiting on you. Use for /recap or '总结最近做了什么'."
---

# Recap — Evidence-Backed Recent Work Summary

Catch the user up on what actually happened in a time window (default: **last 24 hours / today**, or the exact window/topic they named such as `3d`, `this week`, `since my last message`, or `<topic>`).

## 1. Read-Only, Multi-Source Verification First
Keep this turn **strictly read-only** (never edit code, start jobs, or mutate state). Gather facts from real records rather than memory:
- **Code & PRs**: check merged and open PRs (`gh pr list`, `git log --since=...`) and actual live deployment state when available.
- **Tasks & Conversations**: check open/completed items (e.g., Orca `bot item list --all`, `bot chats`, or active issue tracker) so work finished in Side Chats is never missed.
- **State the exact window** you scanned (never silently turn "this week" into "last 2 hours"). Ignore stale/zombie entries unless they block active work.

## 2. Plain-Words Output Contract (Conclusion First)
Write like one colleague catching up another: short plain sentences, zero internal jargon, no commit hashes, file paths, or test counts unless needed to act. Never conflate **PR opened / merged** with **Live**.

1. **1-Line Headline Verdict**: Name the top 1–3 concrete outcomes and state immediately whether anything waits on the user (or "nothing waits on you").
2. **Visuals First (only if real artifacts already exist)**: Show existing screenshots or a tiny Mermaid diagram (`<= 6` boxes) only when it clarifies a visible change or dependency; never fake screenshots or draw status-list boxes.
3. **Shipped / Done (User-Visible Outcomes)**: One plain bullet per finished outcome ("Search stopped timing out after adding the index", not "PR merged, CI green"). Include one real measured before/after number when meaningful. Never mark something Done if it still waits on the user.
4. **In Progress (Active Only)**: Only genuinely moving tracks, 1 line each with current stage and next milestone.
5. **Waiting on You (Decidable From the Reply Alone)**: List ONLY calls only the user can make (approvals, product picks, red lines, missing access). For each: clickable link, what changes, your recommendation, and the risk. Never invent fake action items.
6. **Recurring Blockers / Lessons (Optional — 0 allowed)**: At most 2 real recurring problems or causal lessons, only if genuinely earned.

## 3. Outbound Safety
If the user asks for a team- or partner-shareable recap, strip internal engineering/agent jargon and sensitive terms (running `ystack vet <file> --outbound` if saved to a file).
