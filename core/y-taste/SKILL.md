---
name: y-taste
description: Enforce high-craft UI taste with real data and real app routes. Separate Objective Defects from Subjective Taste and cap subjective polish at 2 rounds.
---

# y-taste — Personal Taste Constitution

Keep product UI crisp, honest, and free of generic AI slop.

## Core Rules
1. **Real Data & Real UI Only**:
   - Never build fake standalone HTML mockups to represent changes in an existing real application.
   - Render real routes with realistic fixtures (and run `break-ui` worst-case data: long names, empty states, zero/huge numbers, CJK/RTL, narrow `320px` viewports).
2. **Strict Split: Objective Defects vs Subjective Taste**:
   - **Objective Defects** (overflow, clipping, low contrast, broken alignment, dead controls, layout shift, console/network errors): **fix immediately** without asking.
   - **Subjective Taste** (mood, color accent, density, layout emphasis): keep aligned with `DESIGN.md` and cap autonomous polish at **max 2 rounds**. If still contested after 2 rounds, switch to `y-options` for a side-by-side owner pick.
3. **Anti-Slop Checklist**:
   - Clear typographic hierarchy and purposeful whitespace over decorative gradients, glassmorphism clutter, or repetitive card grids.
   - Every control uses standard platform affordances; remove dead labels and redundant chrome.
   - Verify visually at `1440px`, `390px`, and `320px` before calling any UI change done.
