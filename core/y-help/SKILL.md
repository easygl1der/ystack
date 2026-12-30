---
name: y-help
description: Live context router. Run ystack status --json and print <= 10 lines showing active lane, git diff scope, and the single clearest next step.
---

# y-help — Live Context Router

Give the user a crisp, zero-fluff orientation from live repository state instead of guessing from memory.

## Procedure
1. Run `ystack status --json` in the target repo.
2. Read the returned JSON:
   - `profile`, `lane` (`fast` | `standard` | `full`), `autoEscalated`, `sensitiveHits`
   - `diffFiles`, `netLines`, `activeTasks`, `nextStep`
3. Output **at most 10 lines** covering:
   - Current lane and why (file count, line delta, any sensitive path escalation).
   - Active `.ystack/active/<slug>/` items (if any) and their epistemic tag (`WIP` vs `Final`).
   - Exact next command or skill to run (`y-discover`, `y-research`, `y-options`, `y-climb`, `y-verify-factory`, or `y-gate`).
4. Never invent status not backed by `ystack status --json` or `git status`.
