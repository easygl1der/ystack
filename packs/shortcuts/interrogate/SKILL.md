---
name: interrogate
description: "Run adversarial cross-family review trying to break a diff or design; only findings backed by a concrete counterexample survive."
---

# Interrogate

Stress-test a change from an adversarial mindset in a fresh context.

## Protocol
1. **Attack Highest-Risk Surfaces First**: Probe auth/permissions, path traversal, shell/CLI parsing, silent fallbacks, null/malformed inputs, and data loss.
2. **Require Concrete Counterexamples**: Every P0/P1 finding must cite the exact file, line, and failing input or reproduction command—drop vague speculation.
3. **Separate Severity Cleanly**: P0 (security/data-loss/broken contract blocker), P1 (edge-case bug or bypass), P2 (clarity/consistency polish).
4. **Enforce Convergence**: Cap rework at 2 rounds; if structural debt blocks convergence, escalate cleanly instead of ping-ponging.
