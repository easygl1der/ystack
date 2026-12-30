# Compounding Insights Ledger

Keep atomic 3-line insight cards here (`<= 30` active cards). Once an insight is enforced by a deterministic L1–L6 gate, mark it `promoted` and retire duplicate prose from skills.

## I1 — Example: Always Prove New Gates Fail Before Passing
- **Status:** active
- **Insight:** Every new test or lint rule must be executed against the broken/unfixed state first to prove it can fail.
- **Evidence:** Caught false-green checks during initial harness setup.
- **Promotion Target:** Wire Able-to-Fail smoke check into `ystack eval` (L6).
