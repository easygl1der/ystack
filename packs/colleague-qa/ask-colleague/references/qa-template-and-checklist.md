# On-Demand Reference: 3-Minute Colleague Q&A Template & Pre-Send Checklist

Read this file only when drafting or reviewing a colleague/stakeholder Q&A handoff.

## 1. Copy-Pasteable Intro Message (Top of Handoff)

> Hi [Name], we reviewed all prior notes and files and already confirmed [N] items (listed at the bottom for reference). Only [M] quick decisions remain — should take under 3 minutes to tick or fill in. Please reply directly inline; nothing on money, accounting, permissions, or approvers will be auto-applied without your explicit confirmation.

## 2. 3-Minute Q&A Document Template

### Section A — Direct Decisions Needed From You
- [ ] **Q1 ([Topic])**: [1-sentence plain business question]
  - Option 1: [Concrete option]
  - Option 2: [Concrete option]
  - *Requires explicit confirmation; do not auto-apply on silence.*

| # | Question (Plain Business Language) | Current Basis or Assumption | Your Answer / Tick |
|---|---|---|---|
| 1 | [Short concrete question] | `[Assumed — confirm]` | |

### Section B — Cross-Team Coordination Needed
| # | Item | Target Team (Ops / Compliance / Finance / IC) | What We Need Confirmed |
|---|---|---|---|
| 1 | [Topic outside recipient authority] | [Team] | [Concrete ask] |

### Section C — Already Confirmed / Auto-Removed (Do NOT Re-Ask)
| # | Topic | Confirmed Rule / Answer | Source & Date |
|---|---|---|---|
| 1 | [Answered topic] | [Confirmed value] | `[file/email, YYYY-MM-DD]` |

## 3. Mandatory 5-Point Pre-Send Self-Check
1. **Zero Duplicates**: Every question checked against all prior emails, chats, PDFs, and sheets; answered items moved to Section C.
2. **No Silence = Approval**: Financial splits, accounting close rules, permissions, and backup approvers require explicit confirmation.
3. **Zero Raw HTML**: Pure Markdown only (no raw HTML tags that break rich editors).
4. **Zero Internal Jargon**: No PR numbers, commit SHAs, agent/skill names, or unrelated project/personal references.
5. **Deterministic Gate PASS**: Run `ystack vet <file> --outbound` and confirm `OUTBOUND VET: PASS` before sending.
