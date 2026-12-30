---
name: y-options
description: Parallel multi-option UI engine with Zero-Iframe Evolutionary Selection Tree: 0: Current State baseline, 2-3 independent variants, top-level live picking, and branching.
---

# y-options — Parallel Multi-Option & Evolutionary Selection Engine

When a UI or architecture direction has real tradeoffs, show concrete divergent options instead of debating in prose.

## Zero-Iframe Evolutionary Selection Tree
1. **Always Include Baseline (`0: Current State`)**:
   - Capture the unmodified current state first so every variant is judged against reality.
2. **Spawn 2–3 Independent Parallel Subagents (`A / B / C`)**:
   - Give each subagent a genuinely distinct thesis in an isolated worktree/branch. Never let one agent invent look-alike tweaks.
3. **Zero-Iframe Hub + Top-Level Live App**:
   - **NEVER embed live app previews inside an `<iframe>`** on a diff hub (iframes block top-level Design Mode element picking and crush responsive viewports).
   - Keep frozen **Before / After** diff records (`1440px`, `1280px`, `768px`, `390px`) cleanly on the review hub, and provide a **top-level full-screen jump** (`liveUrl` on `127.0.0.1`) for native Design Mode element picking and Annotate 1–2s hot-sync.
4. **Evolutionary Branching & Auto-Publish**:
   - Flow: **`A / B / C` -> Archive losers -> Branch Round 2 (`A1 / A2 / A3`) if needed -> `Take` & Auto-Publish**.
   - Record the winner and rejected rationale in `.ystack/active/<slug>/decision.md` and clean up archived temp worktrees.
