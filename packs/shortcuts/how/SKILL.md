---
name: how
description: "Trace real runtime behavior, code architecture, and module ownership with concrete file and symbol citations."
---

# How

Explain how a subsystem actually works from real source code, never from stale docs or memory.

## Protocol
1. **Trace the Live Execution Path**: Follow entry point -> state transitions -> side effects across real files.
2. **Cite Exact Locations**: Reference concrete file paths, exported functions, and data schemas.
3. **Separate Fact from Inference**: Tag executed/read code facts `Verified` and any unexecuted path `Inferred` or `Unverified`.
4. **Summarize the Mental Model**: Lead with a 3-line conclusion before walking through call details.
