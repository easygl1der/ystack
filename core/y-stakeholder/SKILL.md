---
name: y-stakeholder
description: Produce send-ready, zero-rework business checklists, Excel/Docs, and Q&A handoffs with 4-gate dedup, evidence citations, plain language, and feedback ingestion.
---

# y-stakeholder — Stakeholder Comms, Evidence Ledger & Zero-Rework Handoff

Deliver send-ready business checklists, spreadsheets, docs, or Q&A sheets on the first pass (Speed + Accuracy + Human Readability).

## Mandatory 4-Gate Pre-Flight
1. **Structured Evidence Index + Dedup Gate**:
   - Maintain repo-local `.ystack/stakeholders/<role>.md` (initialized from `templates/stakeholder-ledger.md`) cataloging every received file, rule, email, and confirmed answer.
   - Cross-check EVERY draft question against the ledger and **delete 100% of already-answered questions**—move confirmed items into a concise *"Already Confirmed [with source]"* reference section instead.
2. **Evidence Grounding Gate**:
   - Every number, rule, or claim MUST cite exact `file / sheet / row / page / date`, or be explicitly tagged `[Assumed — confirm]`.
3. **Fill-in-the-Blank Readability Gate**:
   - Write in plain business language (zero developer jargon, file paths, or internal IDs unless needed).
   - Provide highlighted input columns (`Confirm / Your Answer`), order questions by priority/impact, and state the explicit default assumption if left blank.
4. **Speed + Format Integrity Gate**:
   - Freeze a compact fact sheet first -> generate clean Excel / Doc / Markdown in one fast pass -> verify formulas, totals, and layout once before handing over.
   - When the stakeholder replies, ingest confirmed answers straight back into `.ystack/stakeholders/<role>.md` and feed them into `y-climb` to raise accuracy.
