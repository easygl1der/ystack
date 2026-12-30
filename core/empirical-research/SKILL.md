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

## 3. Action Triggers & Anti-Reinvention
- **External dependency / new tool / major pattern**: Scan mature OSS/frontier tools, vet license & supply-chain safety (`ystack vet`), trial top 1–2 in isolation, and record one verdict (`adopt | adapt | reject | ask`) in `docs/research/<slug>.md` (verify schema with `ystack check`).
- **Recurring bug (`>= 2` repeats)**: Stop adding prose—promote the invariant into a deterministic L1–L6 gate with Able-to-Fail proof.

## 4. Compounding Insights (`INSIGHTS.md`)
- Close every substantive delivery or milestone with **1–2 crisp Compounding Insights** (atomic 3-line cards: `Insight`, `Evidence`, `Promotion Target`, status `active | promoted | retired`, max `30` active cards).
- Promote recurring insights into deterministic L1–L6 gates and prune retired/promoted prose via `ystack prune --apply`.
