---
name: sharpen
description: "Tighten a vague spec or request into crisp, falsifiable acceptance criteria, exact verification commands, and explicit out-of-bounds."
---

# Sharpen

Turn ambiguous prose into an executable contract before writing code.

## Protocol
1. **Replace Vague Adjectives**: Convert words like "fast", "clean", or "robust" into measurable thresholds or concrete behaviors.
2. **Lock Verification Commands First**: Name the exact commands/tests that must fail on the current state and pass after the fix.
3. **Name Edge & Negative Cases**: List at least 2 concrete bad inputs or failure modes that must be rejected cleanly.
4. **Define Out-of-Bounds**: Explicitly list files, behaviors, or scope that must NOT be changed.
