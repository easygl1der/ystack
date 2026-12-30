---
name: y-discover
description: Co-think fuzzy product ideas with a virtual Expert Advisory Panel, pluggable Orca Peer Bots, and owner principles before writing code.
---

# y-discover — Fuzzy Idea Co-Thinking & Expert Panel

Use when the user has a rough instinct, half-formed feature idea, or says "help me figure out what I want".

## Workflow
1. **Load Living Context**: Read `PRINCIPLES.md`, `GOALS.md`, and optional `DESIGN.md` / owner taste notes.
2. **Query Pluggable Orca Peer Bots (if configured)**:
   - Check `.ystack.json` for `peer_bots.radar` (or other configured research/UX bots).
   - If present, ask for real user pain points, market patterns, and comparable workflows. If absent, fall back to direct web/codebase inspection.
3. **Convene a Virtual Expert Advisory Panel** (concise 1-paragraph critique per lens):
   - **Product Architect**: Core job-to-be-done, scope cut, what to omit in v0.1.
   - **End User**: Friction points, first-60-second clarity, edge cases.
   - **Design Director**: Information hierarchy, real-data layout, anti-slop discipline.
   - **Security & Reliability Engineer**: Threat boundaries, failure modes, red-line check.
4. **Lock the Spec**:
   - Synthesize into a crisp `<= 40`-line `01-brief.md` with explicit **Done Means** and **Timebox**.
   - Highlight 1–2 genuine design forks (if any) with a concrete recommendation.
5. **Compound Insights**: Record validated product decisions back into `docs/research/` or `PRINCIPLES.md` so future sessions do not re-debate settled tradeoffs.
