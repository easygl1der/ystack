# On-Demand Reference: Image Generation & Eyes-On QA

Read this file only when generating or editing bespoke illustrations, posters, or concept visuals with `image-generator` (Nano Banana).

## 1. Writing a Crisp Image Brief
- **Subject & Action**: Name the single focal subject, environment, and mood in plain language.
- **Composition & Aspect Ratio**: State framing (close-up, isometric, wide editorial) and explicit aspect ratio (`16:9`, `1:1`, `4:5`, `9:16`).
- **Palette & Lighting**: Specify 2–3 cohesive color anchors and lighting direction (soft daylight, studio rim light, warm matte editorial).
- **Minimal Text Rule**: Avoid dense labels or paragraphs inside generated pixels; if text is required, limit to 1–4 short uppercase words and spell them verbatim in the brief.

## 2. Mandatory Eyes-On QA (`read_file`)
Never present an uninspected generated image to the user:
1. Call `read_file` on every saved output path immediately after generation.
2. Check 4 pass gates:
   - **Legibility**: Any text is spelled accurately and readable at normal viewing size.
   - **Layout & Anatomy**: No clipped subjects, distorted hands/geometry, or stray artifacts.
   - **Brief Alignment**: Palette, mood, and aspect ratio match what was requested.
   - **Contrast & Clean Edges**: Clean framing with no unwanted borders or watermarks.
3. **Re-Roll Criteria**: If any gate fails, tighten the brief (remove text or simplify composition) and regenerate once before presenting.

## 3. Delivery
- Present the verified image(s) via native Image Carousel (```` ```carousel ```` / `orca-chat-gallery`) so clicking opens full-panel pan-and-zoom.
- Never wrap plain generated PNGs inside an HTML visual iframe.
