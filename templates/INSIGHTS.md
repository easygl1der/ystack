# Falsifiable Insights Ledger

Keep atomic falsifiable insight cards here (`<= 30` active cards). Log 0 cards when a turn has no genuine causal lesson. Preserve `refuted` negative results (they do not count against the active cap); prune `promoted` and `retired` cards via `ystack prune --apply`.

## I1 — Example: Prove New Gates Fail Before Passing
- **Status:** active
- **Prediction:** Requiring every new check to fail on a broken fixture before passing on a fix catches silent no-op gates before merge.
- **Causal Why:** Green-only assertions pass even when a regex, path matcher, or exit code is broken.
- **Failure Boundary / Counterexample:** Does not apply to purely cosmetic formatting with no observable failure mode.
- **Evidence/Repro:** `node bin/ystack.mjs eval` asserts unfixed S1–S6 fixtures fail before reporting PASS.
