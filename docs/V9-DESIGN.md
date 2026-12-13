# V9 design and release notes

V7 is preserved at local Git tag `v7-rollback`, commit `ed6186a`. The V7 ZIP is a separate recovery copy. The campaign still uses ruleset 3 for new games.

[Editable Figma board](https://www.figma.com/design/Px6U4zAGcdTNevmgQwhjXJ?node-id=5-2) contains eight views and seven component sets with six states. The editable board uses Inter and schematic terrain. The game uses the licensed local fonts Cinzel and Source Sans 3 and the original satellite tiles. The board communicates composition and hierarchy. The implementation is not pixel-identical to it.

## Reference principles

- [Anno 1800 UI developer blog](https://www.anno-union.com/devblog-user-interface-2/) informed the hierarchy of resource readouts and compact choices.
- [Civilization VI manual](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/289070/manuals/CIV_VI_25TH_ONLINE_MANUAL_ENG.pdf) informed the full-bleed map and contextual control rail.
- [PlayCraft gallery](https://playcraft.space/gallery/) and [Frostpunk](https://store.steampowered.com/app/323190/Frostpunk/) provided reference points for restrained event panels and a clear focal order.
- [Rise of Nations screenshots](https://www.mobygames.com/game/66179/rise-of-nations-extended-edition/screenshots/windows/) provided examples of peripheral strategy controls.
- [Papers, Please press kit](https://papersplea.se/presskit/) provided a reference for the letter as a physical object.

## Acceptance against FINAL_UI_V8

1. **Figma.** Eight editable views, seven component sets and state variants built. Screen backgrounds remain schematic and the palette is represented by swatches rather than bound variables.
2. **Art direction.** Ink and brass palette, locally licensed fonts, original resource glyphs and consistent index meters implemented. A screen-wide independent contrast audit is still open.
3. **Campaign HUD.** Rebuilt command deck, compact inspector, numbered keyboard choices and guarded Enter commit implemented. Labels identify units and the model supplies each illustrated delta. Mobile report scroll and fold retained. Markers retain neutral region numbers and show a selected ring.
4. **Scenes.** Title typography, envelope flap and return motion implemented. The office artwork is unchanged. Procedural portraits now use individual clothing, hair, shadows and highlights. Physical device hotspot review remains open.
5. **Geography and effects.** Same 84 local tiles and camera. Outer detail edges feather into lower-resolution imagery. Layered pond and reed textures sit inside irregular, feathered banks. The dashed forecast follows the same paths. Resource values and meters animate from recorded state; geographic overlays remain illustrative. No independent exhaustive tile seam review was performed.
6. **Ending, lab, settings.** Historical separation, continuing crisis, lesson and lab comparisons preserved. Settings group audio, motion, text and controls. Learning impact is unmeasured.
7. **Engineering.** Legacy report rules were removed and replaced with a single command deck layout. Model results retained; Edge suite checked seven viewports and campaign flow. Targeted tests covered keyboard confirmation, offline loaded-map decisions and locally bundled fonts. Human teammate pacing and physical-device QA remain open.
8. **Release.** The public repository contains the previous build. The public play URL returned 404. Licence notices for the two added fonts are included. Team code/content licences and prior-work declarations still require confirmation. Captures and a locally exported demo are available for submission review. Publishing and submission remain pending.

## Field archive refinement

The follow-up uses locally bundled Alegreya Sans for reading, IBM Plex Sans Condensed for labels and controls, and Cinzel for the title and desk letter. The [Figma field archive exploration](https://www.figma.com/design/Px6U4zAGcdTNevmgQwhjXJ?node-id=7-75) uses the first two font families. Inter substitutes for Cinzel in that Figma exploration. The implementation keeps file selection, clue saving and the document view in one board.

## Map readability pass

Marsh water and reed overlays now remain visible at the Iraq overview scale. Water uses a deeper channel fill, a moving surface pattern, and a brighter edge that holds up against the satellite base. Region controls use the marsh-system names in the source notes, with restrained cartographic tags instead of numbered circular badges. Their screen size increases as the camera pulls back. The middle label faces west on larger screens. Phone labels stagger east of their map points, and the inspector folds at country scale so it does not cover the marshes. This follows the compact, map-attached icon hierarchy discussed by the [Anno 1800 UI team](https://www.anno-union.com/devblog-user-interface-2/) and the [Civilization VI map and minimap manual](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/289070/manuals/CIV_VI_25TH_ONLINE_MANUAL_ENG.pdf). Artwork, map geometry, and icons remain original to this project.
