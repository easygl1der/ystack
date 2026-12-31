# Third-Party Notices

YStack federates and interoperates with upstream open-source agent skill projects via verified commit-pinned overlays (`overlays/` + `ystack.lock.json`) rather than forking their source trees.

The following upstream projects are acknowledged and attributed under their respective licenses:

1. **elemental-agent-skills** (`frankchu91/elemental-agent-skills`)
   - License: MIT
   - Usage: `tools/elemental.py` (bundled single-file stdlib checker for `PRINCIPLES.md`, `GOALS.md`, and `docs/research/`) and conceptual lineage for YStack's 3 elemental core skills (`core/design-principles`, `core/project-goals`, `core/empirical-research`).

2. **pstack** (`poteto/pstack`)
   - License: MIT
   - Usage: Organizing inspiration (Poteto's 7 Layers of Determinism, `no-prose`, `blast-radius`, `interrogate`, and concise workflow shortcuts implemented as self-contained YStack skills under `packs/shortcuts/`). `packs/shortcuts/swarm` is adapted from pstack `swarm` (Copyright (c) 2026 Lauren Tan, MIT), rewritten for harness-native subagents.

3. **emilkowalski/skills (`break-ui`)** (`emilkowalski/skills`)
   - License: MIT
   - Pinned Commit: `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`
   - Usage: Verified commit-pinned declarative web-pack overlay (`overlays/web/break-ui.overlay.json`) for worst-case UI stress testing, fetched and vetted via `ystack fetch`.
