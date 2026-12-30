---
name: blast-radius
description: "Map what a change could break outside the diff and prove caller safety by running real code instead of prose speculation."
---

# Blast Radius

Prove a change is safe for downstream callers before shipping, especially on shared primitives, auth, data schemas, or CLI contracts.

## Protocol
1. **Enumerate Downstream Callers**: Search all references to modified exports, flags, schemas, and file formats across the repo.
2. **Identify the Riskiest Invariant**: Name the single assumption outside the diff most likely to break silently.
3. **Run Concrete Proof**: Execute an existing or new regression test exercising those callers against the modified code—never rely on "looks safe" prose.
4. **Report Scope Honestly**: State verified callers, exact command run, and any unverified external consumers.
