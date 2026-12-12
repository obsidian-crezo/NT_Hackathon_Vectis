# Game UI patterns

These patterns support the strategy game described in [PROJECT_BRIEF.md](../../docs/PROJECT_BRIEF.md). They are design guidance, not evidence about the marshes or a finalized game specification.

## Seasonal report

1. Show the season and a short fictional-scenario label.
2. Present one concise report at a time. Mark dialogue as fictional and historical material as sourced or awaiting verification.
3. Summarize state changes with text and values as well as color.
4. Offer one clear next step into the decision phase.

## Persistent state bar

- Keep the most relevant state visible across the turn.
- Use labels and units only when defined. Do not present arbitrary scores as observed measurements.
- On narrow screens, wrap or collapse secondary details without hiding the current state.
- Include a text explanation for any icon, color, or bar segment.

## Decision cards

- State the action in a short heading.
- Explain a likely consequence as a model assumption or scenario, not a proven effect.
- Show costs or constraints before selection.
- Use a real button or radio control, visible keyboard focus, and a selected state that is not color-only.
- Keep the action available by keyboard and touch; do not require drag gestures.

## Map or canvas

- Use a small number of clear layers and a restrained palette.
- Do not imply geographic precision if the map is schematic.
- Provide a text list or summary of the same changes shown on the canvas.
- Let the player inspect what changed between turns.

## Final reveal

- Identify the real place and historical events only with checked sources.
- Show fictional scenario results separately from documented events.
- Compare choices against the same scenario inputs and label the comparison as a model output.
- Do not score historical harm as a win condition or reward.

## Restoration lab

- Explain what can be changed and which inputs remain uncertain.
- Use the same random seed and external scenario for strategy comparisons where possible.
- Show ranges or distributions only when the model computes them; never invent validation figures.
- Include an export or reset action only when it works and is described accurately.
