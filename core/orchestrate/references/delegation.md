# On-Demand Reference: Delegation, Warm Workers & Capability Routing

Read this file only when deciding whether to spawn subagents/workers or hand off across harnesses.

## 1. Inline vs Spawn Decision Matrix
- **Do Inline (0 spawns)**: Single-file lookups, Fast Lane edits (`<= 2` files, `<= 80` lines), or quick deterministic checks.
- **Spawn Parallel Read-Only Researchers**: Independent codebase/doc/OSS exploration where findings aggregate into one brief.
- **Spawn Disjoint Builders (`<= 6` writers)**: Strictly non-overlapping file slices; never let two writers edit the same file concurrently.

## 2. Dual Dispatch Contract (Required on Every Spawn)
Every subagent or worker prompt MUST lock:
1. **What to do**: exact scope, target paths, and out-of-bounds files.
2. **Concrete acceptance criteria & test command**: exact commands that must fail first (where applicable) and exit `0` before returning.
3. **Timebox**: research `<= 10 min`, single slice `<= 20–30 min`, review convergence `<= 2` rework rounds.

## 3. Warm Worker Reuse, Blind A/B/C Forks & Fresh Blind Reviewers
- **Reuse a Warm Worker** for rapid iterative edits on the same slice or UI Annotate loop.
- **Major Design/Architecture Forks**: Spawn **3 independent blind A/B/C option builders** (each unseen by the others) alongside `0: Baseline`, synthesize their concrete disagreements, and present 1 recommendation.
- **Always Spawn Fresh** for independent blind review or any model switch—never let a builder self-certify high-risk diffs.
- Keep cross-harness handoff packets **`< 3 KB`** (`ystack handoff <slug>`) instead of hauling chat history.

## 4. External Capability Routing (Tool-Plane Discovery)
- Check locally installed specialist skills first for UI/visuals, slide decks, video/recording, mobile emulators, or formal verification before falling back to generic instructions.

## 5. 4-Step Blind A/B Open-Source Skill Auto-Discovery Loop
When no installed skill covers a recurring or specialist task:
1. **Two Independent Search Passes (`Scout A` + `Scout B`)**: Run 2 parallel read-only searches with distinct query angles across GitHub and open-source skill ecosystems (avoid narrow single-query hits).
2. **Deterministic Pre-Filter (`ystack vet` + `ystack curate --compare`)**: Eliminate unsafe, bloated, or redundant wrappers down to Top 2 distinct candidates (`A` vs `B`) plus `Baseline (No Skill)`.
3. **Blind Isolated A/B Trial**: Run both candidates and baseline on a tiny real slice of the user's task, anonymizing outputs (`Candidate X` vs `Candidate Y`) for cross-family blind grading (output quality + token/step delta).
4. **Adopt, Extract-Pattern, or Reject**: Pin & adopt if the winner clearly beats baseline; extract 1 core pattern if wrapped in bloat; reject both if neither beats baseline—then immediately finish the user's real task.
