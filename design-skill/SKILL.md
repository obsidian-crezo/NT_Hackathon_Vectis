---
name: design-skill
description: Design, implement, critique, or polish interfaces for THE MARSHES REMEMBER browser strategy game. Use for game screens, typography, maps, motion, accessibility, and responsive behavior; skip for backend-only work.
---

# Game interface design skill

Design readable, atmospheric game interfaces that keep the player’s choices clear and historical evidence separate from fiction. The planned runtime uses plain browser HTML, CSS, and JavaScript; keep design guidance independent from extra packages or build tooling.

## Workflow

1. Read [the project brief](../docs/PROJECT_BRIEF.md), current game files, and any project instructions. Confirm whether a screen is fictional, historical, or model-generated.
2. Inspect current tokens, layout, and assets. Reuse them where they fit. Do not invent research claims, source citations, validated results, or model values.
3. Design the whole interaction state: initial, selected, disabled, loading, consequence, reveal, and error states as applicable.
4. Keep the player’s next action clear while letting the landscape and reports carry the atmosphere.
5. Review the interface at mobile and desktop sizes, by keyboard and touch, and with reduced motion enabled. Report anything not visually checked.

## Visual direction

- Use muted olive and charcoal as the base, with sand, reed, clay, and water tones as restrained accents.
- Use cinematic landscape framing and minimal interface chrome. Keep the text and controls legible over every image.
- Papers, Please, Terra Nil, and Suzerain are mood and hierarchy references only. Do not copy their artwork, wording, or specific screens.
- Use a serif or humanist display face for story headings. Keep body copy simple, with enough size and line spacing to read on a phone.
- Keep history, fictional dialogue, model assumptions, and user choices visually distinct as well as explicitly labelled.

## Layout patterns

- **Seasonal report:** season and scenario label, short report, source or fiction marker, then the relevant state changes.
- **Persistent state bar:** keep key state visible during a turn; provide text labels and values so meaning does not depend on colour or icon shape.
- **Decision cards:** concise title, consequence description, cost or constraint, and a clear selected state. Keep the whole card operable by keyboard and touch.
- **Map or canvas:** use an evolving landscape as context, not the sole source of information. Provide a text summary or equivalent list of changes.
- **Final reveal:** clearly separate the fictional unnamed setting, the sourced historical account, and the player’s counterfactual results.
- **Restoration lab:** compare strategies against the same uncertain inputs; label every scenario as simulated until validation has been completed.

See [game UI patterns](references/game-ui-patterns.md) for screen outlines and interaction notes.

## Typography and layout

- Use a serif or humanist display face for story text and a highly legible body face for reports, controls, and numeric state.
- Keep body text readable at phone size; avoid tiny labels for essential status or instructions.
- Use a consistent spacing scale and a responsive layout that remains useful at 360 px wide.
- Prevent landscape art, state bars, and decision panels from forcing horizontal scrolling.

## Accessibility and interaction

- Meet WCAG AA text contrast, including 4.5:1 for body text. Check the real foreground and background pair, including over imagery.
- Make every decision and navigation action usable by keyboard. Use semantic controls, a visible focus indicator, and logical focus order.
- Never communicate a state change by colour alone. Pair colour with text, labels, icons with meaning, or shape.
- Provide text alternatives for landscape images and a textual summary for map or canvas changes.
- Respect `prefers-reduced-motion`. Motion must be subtle, purposeful, and disabled or reduced when requested.
- Make touch controls at least 44 px in both dimensions where practical, with enough space between choices.
- For Arabic support, set the correct language and right-to-left direction, mirror directional layout where appropriate, preserve map orientation intentionally, and test mixed Arabic/Latin text and numbers for bidi issues.

## Motion

- Use motion to show a state change, reveal a consequence, or connect a report to the landscape.
- Keep transitions short and avoid blocking decisions while animation runs.
- Provide a static state when reduced motion is preferred. Do not use looping or parallax as the only way to convey information.

## Review checklist

- [ ] The screen labels fiction, historical evidence, and model output correctly.
- [ ] The next decision is clear, and its effects are not described as verified if they are hypothetical.
- [ ] Seasonal report, persistent state, choices, map/canvas, and reveal have a clear visual hierarchy.
- [ ] Body text reaches 4.5:1 contrast and remains readable at 360 px.
- [ ] Every decision works by keyboard and touch; focus is visible and target size is at least 44 px.
- [ ] State meaning does not depend on colour alone.
- [ ] Landscape and map changes have a text alternative.
- [ ] Motion is restrained and respects `prefers-reduced-motion`.
- [ ] Right-to-left layout has been considered for planned Arabic translation.
- [ ] No unsupported facts, data, sources, or validation results have been added.

## Resource map

See the [resource compatibility table](../RESOURCES.md) before using an upstream repository. The game runtime must remain plain HTML, CSS, and JavaScript without added installs or a build pipeline.

| Resource | Use |
|---|---|
| [Radix Colors](../RESOURCES.md#typography-and-color) | Copy selected static color values, then verify contrast in context. |
| [Fontsource](../RESOURCES.md#typography-and-color) | Self-host a chosen font only after checking that font’s individual license. |
| [Motion](../RESOURCES.md#motion) | Consider only small JavaScript interactions; keep a no-library path and reduced-motion support. |
| [Variant Design Skill](../RESOURCES.md#agent-skills-and-plugins) | Explore distinct interface directions without adding its tooling to the game. |
| [Prompt Engineering Guide](../RESOURCES.md#prompt-libraries) | Improve prompt structure; it is not a historical source. |
