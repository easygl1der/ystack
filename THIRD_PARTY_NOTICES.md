# Third-Party Notices

YStack federates and interoperates with upstream open-source agent skill projects via declarative overlays (`overlays/`) and lockfile pinning (`ystack.lock.json`) rather than forking their source trees.

The following upstream projects are acknowledged and attributed under their respective licenses:

1. **elemental-agent-skills** (`frankchu91/elemental-agent-skills`)
   - License: MIT
   - Usage: `tools/elemental.py` (bundled single-file stdlib checker for `PRINCIPLES.md`, `GOALS.md`, and `docs/research/`) and conceptual lineage for YStack's 3 elemental core skills (`core/design-principles`, `core/project-goals`, `core/empirical-research`).

2. **pstack** (`poteto/pstack`)
   - License: MIT
   - Usage: Organizing inspiration (Poteto's 7 Layers of Determinism) and declarative overlays for direct shortcut and verification skills (`reframe`, `sharpen`, `bro`, `how`, `why`, `teach`, `ketchup`, `blast-radius`, `interrogate`, `unslop`, `no-prose`, `create-verification-skill`, `create-formal-verification-skill`).

3. **impeccable** (`pbakaus/impeccable`)
   - License: Apache-2.0
   - Usage: Declarative web-pack overlay (`overlays/web/impeccable.overlay.json`) with frontmatter budget trimming and network auto-download disabled.

4. **emilkowalski/skills (`break-ui`)** (`emilkowalski/skills`)
   - License: MIT
   - Pinned Commit: `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`
   - Usage: Declarative web-pack overlay (`overlays/web/break-ui.overlay.json`) for worst-case UI stress testing.
