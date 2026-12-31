---
name: swarm
description: "Fan out parallel subagents over slices or a race, drain them, and return one verified report. Use for /swarm, 'swarm this', '蜂群', or wide research coverage; not for a few tool calls."
---

# `/swarm` — Parallel Workers, One Report

Adapted from pstack `swarm` (MIT). Workers are your own harness's subagents, so it runs the same in Claude Code, Codex, Antigravity, and Cursor.

## 1. Frame

- State the done predicate and the report to return.
- Pick the shape: **partition** into non-overlapping slices, **race** N workers on one brief, or mix. For a race, declare `first pass`, `rank all`, or `best-of` before spawning.
- Use a light model for lookup and extraction, a stronger one for research, review, and judgment. Owner or project model rules win.
- Give workers a list of what is already known so they do not find it again.

## 2. Fan Out

- Spawn all workers together with the native subagent tool: normally 4 to 8 readers, or at most 6 writers. No subagent tool means say so and stop; one agent working in sequence is not a swarm.
- In Orca, use `orca orchestration worker-start` instead only when the owner asks for workers or the project is on another computer.
- Every brief stands alone: goal, exact slice, out of bounds, how to verify, timebox, and what to report.
- Each worker writes its own output file. Workers that edit code each get their own git worktree.
- Workers are read-only on outside services, do not spawn workers, and never work around a rate limit or block.
- Workers end with `PASS`, `ISSUES`, or `BLOCKED` plus evidence.

## 3. Aggregate

- Read every result and re-check key claims yourself: date, author, and quoted words for sources; run the check for code.
- Drop a result without evidence and respawn that worker once. After a second miss, record a gap. A gap is not a pass.
- Remove duplicates across slices.

## 4. Report

One report: result table, one line per issue, gaps and dropouts, and the race rule if used. Never paste raw worker output.

**Example:** `Use swarm: 6 workers, one slice each, to find how teams review agent-written PRs. Every finding needs a link and a date.`
