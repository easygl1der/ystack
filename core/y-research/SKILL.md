---
name: y-research
description: Anti-reinvention tool and OSS research. Build criteria, dual-source scan, repo-vet bloat filter, disposable container trial, and comparison table.
---

# y-research — Anti-Reinvention Research Pipeline

Never build from scratch before verifying whether a clean, maintained open-source solution already exists.

## 6-Step Pipeline
1. **Criteria Table**: Define 4–6 weighted must-have / nice-to-have criteria anchored to `PRINCIPLES.md` (`P<n>`) and `GOALS.md` (`G<n>`).
2. **Parallel Dual-Source Scan**:
   - **Code & Repo Reality**: Inspect live repository activity, license, dependencies, stars/issues, and actual source code.
   - **Real User Sentiment**: Check practical failure reports, migration pain, and maintenance health.
3. **Independent `repo-vet` Bloat & Security Filter**:
   - Run `ystack vet <dir>` on cloned candidates.
   - Classify each candidate as **`Adopt`** (use directly), **`Borrow`** (extract small clean pattern/module), or **`Reject`** (bloat, bad license, security risk, or unmaintained).
4. **Disposable Container Live Trial (Top 1–2)**:
   - Run the top 1–2 candidates in an isolated container or temp directory against a realistic task—never rely on README claims alone.
5. **Plain Comparison Table + Evidence**:
   - One row per product with concrete metrics, license, bloat score, live-trial result, real screenshots (for UI tools), and an explicit **`Unverified`** column for anything not directly tested.
6. **Persist Verdict**: Save a concise research note under `docs/research/YYYY-MM-DD-<slug>.md` with a single `**Verdict:** adopt | adapt | reject | ask` and verify with `ystack check`.
