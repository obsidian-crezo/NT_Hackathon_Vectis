# Ending design research

13 December 2026 · The Marshes Remember

## What changed

The original desktop and phone captures showed a long stack of orders beside a much shorter account of the drainage. A player looking for a single choice had to scroll past other tables. The new sequence holds the last shot, leads with the campaign outcome and keeps one selected order in view. The chart, orders and historical comparison share a season. The historical date has a separate control. The closing scene leaves room for the landscape.

## Visual references

Reviewed publisher screenshots in the Steam galleries. These informed composition only. No artwork, icons, fonts, code or game text came from these games.

| Reference | Observation and application |
| --- | --- |
| [Civilization VI](https://store.steampowered.com/app/289070/) · [manual, p. 150](https://steamcdn-a.akamaihd.net/steam/apps/289070/manuals/CIV_VI_25TH_ONLINE_MANUAL_ENG.pdf?t=1590082071#page=150) | Rankings and contextual panels keep the world in sight. Keep the outcome visible while inspecting trends. The chart is an original design. I could verify the rankings view, not the exact postgame graph. |
| [Frostpunk](https://store.steampowered.com/app/323190/) · [ending discussion](https://uu.diva-portal.org/smash/get/diva2%3A1869962/FULLTEXT01.pdf#page=58) | An isolated, lit settlement against fog gives a sense of distance. Let the map recede before the photographs, then hold the final line in silence. |
| [Pentiment](https://store.steampowered.com/app/1205520/) | Editorial margins and a clear change of type between headings and narrative. Reserve pixel capitals for short titles. |
| [Suzerain](https://store.steampowered.com/app/1207650/) | Keep a political choice beside its context. Show the speaker, order and consequences together. |
| [Rise of Nations](https://store.steampowered.com/app/287450/) | Use compact edge controls and a single resource strip. Keep full tables optional. |
| [Papers, Please](https://store.steampowered.com/app/239030/) | Restrained pixel texture and a physical ledger. Use clipped corners, stamped lettering and a limited palette. |

## Implementation references

Reviewed the README, licence and package metadata alongside these examples. No dependency was added. The code in the game is local HTML, CSS, Canvas, SVG and JavaScript.

| Project and material inspected | Application and cost |
| --- | --- |
| [Animate.css base rules](https://github.com/animate-css/animate.css/blob/main/source/_base.css) | Respect reduced motion at the CSS level. No runtime dependencies, Hippocratic 2.1. No styles copied. |
| [Motion sequence construction](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/animation/sequence/create.ts) | Use a single elapsed time for fades and cues. MIT, motion package pulls in framer-motion. Used the browser clock instead. |
| [Chart.js interactions](https://www.chartjs.org/docs/latest/configuration/interactions.html) and [accessibility](https://www.chartjs.org/docs/latest/general/accessibility.html) | Select the nearest season. Provide an equivalent HTML table and a keyboard slider. MIT, includes @kurkle/color. |
| [D3 exports](https://github.com/d3/d3/blob/main/src/index.js) and [linear scales](https://d3js.org/d3-scale/linear) | Explicit 0–100 domain. A direct transform suffices for nine samples. ISC, aggregate includes axis, array, brush and other modules. |
| [Google Fonts Cinzel licence](https://github.com/google/fonts/blob/main/ofl/cinzel/OFL.txt) | Existing local Cinzel capitals drawn on a small pixel grid. IBM Plex Sans Condensed for reading. SIL OFL 1.1, existing files and [credits](../assets/CREDITS.md). No remote font calls. |
| [Radix tabs](https://github.com/radix-ui/primitives/blob/main/packages/react/tabs/src/tabs.tsx) | Arrow keys, Home and End move focus and selection together. Native buttons expose pressed state. MIT, React and sibling primitives would be unnecessary here. |

## Tools and limits

Reviewed local skill and repository inventories. No reusable game interface library surfaced in the local checkouts. Used UI UX Pro Max for hierarchy, target size, contrast and motion guidance. Used Figma file creation and Figma Use for [editable desktop and phone compositions](https://www.figma.com/design/58FXChvhMCNTHJMRHa6isF). The traces are layout guides. The shipped graph reads saved campaigns only. Used Edge through Playwright for baseline captures and offline testing. Game UI Database blocked automated access. The original FINAL_ENDING.md was absent from the available files. V2 and the checked-out implementation supplied the integration requirements.

[Historical sources](../SOURCES.md) and [asset credits](../assets/CREDITS.md) remain the evidence record. The comparison assigns space to two separately framed NASA images. It makes no registration or area measurement claim. USGS, NASA, UN Iraq and Human Rights Watch returned HTTP 200. UNESCO returned 403 to the automated request. Its link remains available alongside UN Iraq.
