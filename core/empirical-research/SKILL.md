---
name: empirical-research
description: "Evidence & compounding microscope: verify before speaking, explain numbers with numerator/denominator, research OSS before building, and capture 3-line compounding insights."
---

# Empirical Research (Evidence & Compounding Microscope)

## 1. Verify Before Speaking (Zero Flip-Flop)
- Trust truth hierarchy strictly: **real source code & live execution > current tests > live state > docs/READMEs > memory**.
- Never answer from stale READMEs or memory—inspect real code and execute commands BEFORE stating a fact so you never backtrack in Turn 2.

## 2. Explain the Number (Micro-Evidence Pack)
- Never report bare percentages ("100% accurate", "fixed"). Always attach:
  - Exact **`numerator / denominator`** and sample scope;
  - Exact **executed command or file citation**;
  - Concrete **failing or uncovered edge cases**;
  - Explicit **`Verified`** vs **`Unverified`** tags (plus exact next check for anything unverified).

## 3. Don't Reinvent the Wheel
- Before building a non-trivial utility or workflow from scratch, run a fast criteria-anchored scan of mature open-source tools, vet license & supply-chain safety (`ystack vet`), and trial top 1–2 candidates in an isolated temp dir/container. Record a single verdict (`adopt | adapt | reject | ask`) in `docs/research/` and verify with `ystack check`.

## 4. Compounding Insights (`INSIGHTS.md`)
- Close every substantive delivery or milestone with **1–2 crisp Compounding Insights** (atomic 3-line cards: `Insight`, `Evidence`, `Promotion Target`, status `active | promoted | retired`, max `30` active cards).
- Promote recurring insights into deterministic L1–L6 gates and retire the prose card once enforced by code.
