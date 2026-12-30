# Expiring Best-Practices Renewal Checklist

Run quarterly or after any major frontier model upgrade. Every skill sentence is an expiring hypothesis—keep only what beats the unguided baseline on blinded evals.

## Renewal Protocol
1. **Verify Harness & Run Blinded Baseline vs Active Pack**:
   - Run `ystack eval` to confirm the unfixed-fixture Able-to-Fail smoke test passes.
   - Use `ystack eval setup <dir>` to scaffold fresh S1–S4 workspaces for manual or scripted blinded baseline-vs-profile runs, and grade each workspace with `ystack eval score <dir> --json`.
2. **Retire Prose Beaten by Baseline**:
   - Delete any skill rule that increases tokens or cognitive load without improving verified outcomes.
3. **Promote Recurring Failures to L1–L6 (`no-prose`)**:
   - Any mistake seen `>= 2` times since last renewal becomes a deterministic type, lint, test, or guard (with Able-to-Fail proof), and its Layer 7 prose is deleted.
4. **Verify Budgets & Hygiene**:
   - Run `ystack doctor --strict`, `ystack vet .`, and `node --test tests/*.test.mjs`.
   - Record date, model generation, and pruned byte delta in the commit message.
