---
name: y-options
description: Parallel multi-option UI/design engine. Always include 0: Current State baseline plus 2-3 independent variants with frozen Before/After and Live Interactive views.
---

# y-options — Parallel Multi-Option Engine

When a UI or architecture direction has real tradeoffs, show concrete divergent options instead of debating in prose.

## Protocol
1. **Always Include Baseline (`0: Current State`)**:
   - Capture the unmodified current state first so every candidate is judged against real reality.
2. **Spawn 2–3 Independent Parallel Subagents**:
   - Give each subagent a genuinely distinct design thesis (e.g., compact density vs progressive disclosure vs workflow-first) in an isolated worktree or branch.
   - Never let one agent invent 3 look-alike tweaks of the same layout.
3. **Multi-Viewport Review Hub**:
   - Capture frozen **Before / After** screenshots (`1 / 2 / 3`) at `1440px`, `1280px`, `768px`, and `390px`.
   - Provide an in-place **`4: Live Interactive`** view with per-card `liveUrl` (bound to `127.0.0.1` via Orca Browser) and explicit **`Take` / `Skip`** actions.
4. **Decision & Cleanup**:
   - Record the chosen option and rejected rationale in `.ystack/active/<slug>/decision.md`.
   - Discard unchosen temporary branches/worktrees cleanly once merged.
