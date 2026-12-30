---
name: visualize
description: "Visual & image delivery router: pick native carousel, Mermaid, image-generator, interactive HTML visuals, cloud docs, or video—never fake real product UI as static HTML."
---

# Visualize — Visual & Image Delivery Router

Pick the lightest, highest-clarity visual medium on the first pass. Load `references/` strictly on demand.

## 6-Row Delivery Router

| Need | Medium & Tool | Guardrail |
|---|---|---|
| **1. Existing images, screenshots, rendered PNGs** | Native Image Carousel (```` ```carousel ```` / `orca-chat-gallery`) | Click-to-pan-and-zoom; NEVER wrap plain images inside an HTML visual iframe. |
| **2. Architecture, flow, sequence, state diagrams** | Native inline `mermaid` in Orca/Markdown chat; Pele PNG (`quick-diagram`) for Slack/Telegram | Quote node labels with parentheses or special characters. |
| **3. Bespoke illustrations, posters, concept visuals** | `image-generator` (Nano Banana) -> native carousel | MUST visually inspect every generated image via `read_file` before showing the user. |
| **4. Interactive charts, dashboards, mechanism explainers** | Inline `::orca-visual` or standalone `visual-explainer` opened in right-side tab (`orca file open` / `orca browser tab create`) | **Iron Red Line**: NEVER draw fake static HTML mockups to substitute for real product UI (iterate directly on the real app). |
| **5. Long collaborative cross-device reports** | Cloud collaborative docs (`open-artifacts-cloud`, native Mermaid) | Run mandatory live cloud read + outline check before sharing the URL. |
| **6. Product demos, walkthroughs, narrated explainers** | External screen-recording or motion-video tools (e.g., `human-recording`, `hyperframes`, or an independently installed custom narrated video skill) | Deliver as clickable local file links; never embed video inside an HTML visual card. |

## On-Demand References (0 Always-On Bytes)
- Generating or editing images: read `references/image-generation.md`.
- Building interactive HTML/SVG visuals or charts: read `references/html-visuals-and-charts.md`.
