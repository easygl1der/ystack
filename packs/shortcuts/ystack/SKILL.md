---
name: ystack
description: "YStack single entry point: sharpen vague prompts, reframe problems, apply L0-first orchestration, upfront tests/acceptance, and route to the right YStack shortcut."
---

# `/ystack` — Single Entry Point

When invoked as `/ystack <your request or raw idea>`:

1. **Prompt Sharpen & Reframe (if the ask is vague or exploratory)**:
   - Restate in 3 crisp lines: **Goal** (what changes for whom), **Out of Scope**, and **Done Means** (concrete failing-before-passing tests or checks).
   - Challenge hidden assumptions (`reframe`) if a simpler L0 deterministic solution exists.
2. **Apply YStack Core Automatically**:
   - **L0 -> L1 -> L2 Escalation (`orchestrate`)**: Deterministic code/SQL/formulas first -> single-shot bounded extract -> multi-turn agent last.
   - **Verify Before Speaking (`empirical-research`)**: Read real code/logs/data before claiming facts; cite exact `numerator/denominator` and `Verified` vs `Unverified`.
   - **Tests & Acceptance First (`project-goals`)**: Define failing-first checks before edits; static checks first -> mixed blind review (max 2 rework rounds).
   - **Conclusion First & Zero Fluff (`design-principles`)**: Lead with the verdict; for major forks show `0: Baseline` + 3 distinct options + 1 recommendation.
3. **Route Explicit Sub-Commands (if named after `/ystack`)**:
   - `recap` | `swarm` | `sharpen` | `reframe` | `how` | `why` | `teach` | `interrogate` | `blast-radius` | `no-prose` | `visualize` | `ask-colleague` -> read and execute that skill directly.
   - `habit <note>` -> record private cross-project preference via `ystack note`.
