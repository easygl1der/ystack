---
name: ask-colleague
description: "Pre-interview colleague Q&A pack: dedup against all primary history first, split direct gaps vs cross-team items, format 3-min checklists, and run outbound boundary vet."
---

# Ask Colleague — Zero-Rework 3-Minute Q&A Loop

Never ask a colleague anything already answered in history, and never send a wall of text when a 3-minute checklist will get a same-day reply.

## 4-Step Loop
1. **Zero-Duplicate Pre-Flight**: Search ALL primary sources read-only first (emails, chat logs, PDFs, screenshots, spreadsheets, project docs). Move every already-answered item into an *Already Confirmed / Auto-Removed Ledger* with exact source + date—never re-ask it.
2. **Split Received vs True Gaps vs Owner**: Separate (a) what we already have, (b) genuine open gaps the recipient can answer directly, and (c) items requiring coordination with another team (Ops / Compliance / Finance / IC).
3. **3-Minute Ultra-Lean Format**: Use checkboxes (`[ ]`), pick-one options, or concise tables instead of essay questions. **NEVER treat silence as approval** on money, accounting, permissions, or approver authority. Attach 1 short copy-pasteable send message at the top.
4. **Privacy & Boundary Gate**: Strip internal engineering jargon (PRs, commits, skill/framework names), personal matters, and unrelated company/project terms. Run `ystack vet <file> --outbound` (checking `.ystack.json` `stakeholder.forbiddenTerms`) before sending.

## On-Demand Template & Checklist (0 Always-On Bytes)
- Ready-to-use 3-minute Q&A template and 5-point pre-send self-check: read `references/qa-template-and-checklist.md`.
