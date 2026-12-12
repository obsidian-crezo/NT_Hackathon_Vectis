---
name: design-skill
description: Design, critique, or polish web and mobile interfaces, design systems, and social graphics. Use for visual direction, layout, typography, color, interaction, responsive behavior, and design review; skip for backend-only tasks.
---

# Design Skill

Create distinctive, legible interfaces that serve the product and its users. Use Instagram as a source of visual storytelling patterns, not as a brand or UI to copy. Do not add dependencies or copy a visual reference without first checking the project stack, existing components, licenses, and user intent.

## Workflow

1. Read the product brief, audience, primary task, existing repository instructions, and current UI. If the brief is incomplete, make only reversible visual choices and label assumptions.
2. Identify the stack, design tokens, component patterns, and existing assets. Reuse the project’s system before introducing another library.
3. Choose one clear visual direction that fits the product. Use contrast, type, image treatment, and layout to give it character; avoid stacking trends without purpose.
4. Build the smallest coherent experience around the primary task. Design responsive behavior and interaction states along with the static screen.
5. Review with the checklist below. Use a real render or design preview when available; don’t claim visual verification without seeing the result.

## Design principles

### Hierarchy

- Make the primary action and the page’s main idea clear at a glance.
- Use one dominant focal point per view, then supporting evidence and detail.
- Use size, weight, spacing, position, and contrast together; do not use color alone to signal meaning.
- Give every section one job. Remove decoration that competes with the content.

### Spacing and layout

- Start from a consistent 4 px base spacing scale: **4, 8, 12, 16, 24, 32, 48, 64, 96 px**. Use the project’s existing tokens if they differ.
- Use a responsive grid: a compact column system on mobile and a wider 12-column grid on desktop where it helps. Align related content; vary the composition intentionally for editorial emphasis.
- Keep paragraph measure comfortable, reserve generous negative space around headlines, and avoid fixed-width layouts that cause horizontal scrolling.
- Keep tap targets comfortably usable (aim for 44 × 44 CSS px) and space adjacent controls.

### Typography

- Use one expressive display family and one highly readable text family at most; a single well-chosen family is often enough.
- Establish a small type scale with clear roles for display, heading, body, label, and caption. Use fluid sizing for large display type when the layout needs to scale.
- Body copy should normally be at least 16 px with readable line-height. Keep captions useful at small sizes and avoid long all-caps text.
- Pair type by contrast in role and texture, not by choosing two unrelated “interesting” fonts. Self-host fonts when practical and respect each font’s license.

### Color and access

- Define semantic tokens for text, surface, border, accent, focus, success, warning, and error. Check both light and dark contexts if both exist.
- Meet WCAG AA contrast: 4.5:1 for normal text and 3:1 for large text; meaningful non-text controls and indicators need at least 3:1 against adjacent colors. Verify actual pairs rather than trusting palette names.
- Preserve visible keyboard focus, labels, meaningful alternative text, and reduced-motion behavior. Never use color as the only signal.
- Use gradients as a controlled surface or accent. Keep text on gradients legible across the entire text area.

### Motion and interaction

- Animate state changes or guide attention; keep decorative motion subtle and optional.
- Prefer short transitions with a clear easing curve. Avoid animating layout in ways that cause jank or obscure content.
- Support `prefers-reduced-motion`; provide a static equivalent for large or looping movement.
- Give hover, focus, pressed, loading, success, and error states clear feedback. Ensure touch and keyboard behavior work without hover.

## Instagram-inspired patterns

- **Carousel:** cover with one clear promise → context or tension → one idea per slide → example or proof → concise takeaway → optional next action. Make each card understandable alone while creating a reason to continue.
- **Story-format safe zones:** design for 9:16 when appropriate and keep essential copy, faces, and logos inside a central safe area. Meta’s ad guidance differs by placement; for example, its Stories guidance advises leaving roughly 14% at the top and 20% at the bottom clear. Recheck current placement guidance and preview in the target app before publishing.
- **Cover slides:** use one strong headline, one visual anchor, and a small consistent series label. Make the first frame readable at thumbnail size.
- **Quote cards:** prioritize the quote, preserve attribution, use a calm background, and keep decorative marks secondary.
- **Bold headline + small caption:** use an expressive headline for the hook, then a short readable caption for context. Keep important instructions out of tiny text.

For expanded examples and layout recipes, read [Instagram patterns](references/instagram-patterns.md).

## Review before shipping

- [ ] The main idea and primary action are clear without explanation.
- [ ] The layout has a visible hierarchy and consistent spacing; the visual style fits the product.
- [ ] Mobile, tablet, and desktop layouts work without clipping or horizontal scroll.
- [ ] Text and meaningful UI states meet contrast needs; focus is visible and keyboard paths work.
- [ ] Buttons and controls have readable labels and usable touch targets.
- [ ] Images have appropriate crops and alt text; social assets preserve story/reel safe areas.
- [ ] Motion is purposeful, fast, and reduced-motion aware.
- [ ] Empty, error, loading, success, hover, focus, and pressed states are considered where applicable.
- [ ] Existing components and tokens were reused; new dependencies have a clear reason and compatible license.
- [ ] A real preview was inspected at representative viewport sizes; any unverified state is reported honestly.

## Resource map

See the current project’s [curated resource library](../../../RESOURCES.md) for compatibility and metadata.

| Resource | Use it when |
|---|---|
| [Impeccable — Agent Skills and Plugins](../../../RESOURCES.md#agent-skills-and-plugins) | You need sharper design critique language or a focused polish pass. |
| [Variant Design Skill — Agent Skills and Plugins](../../../RESOURCES.md#agent-skills-and-plugins) | The visual direction is uncertain and you want distinct options before choosing. |
| [shadcn/ui and Radix — UI Components](../../../RESOURCES.md#ui-components) | The project is React and needs component source or accessible interaction primitives. |
| [Motion — Motion](../../../RESOURCES.md#motion) | A motion interaction materially improves understanding or feedback. |
| [Fontsource and Radix Colors — Typography and Color](../../../RESOURCES.md#typography-and-color) | You need self-hosted font packages or a semantic color-scale starting point. |
| [Seamless — Social / Instagram Templates](../../../RESOURCES.md#social--instagram-templates) | You are exploring carousel structure or export formats; verify current platform behavior. |
| [Superdesign Prompts — Prompt Libraries](../../../RESOURCES.md#prompt-libraries) | You need examples of full, specific interface prompts and their visual intent. |

Do not install every listed project. Choose only what fits the existing stack, product, and license needs.
