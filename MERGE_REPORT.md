# Marshes integration

The common ancestor was 0a77c7b. Local backup codex/backup-local-shorelines (aa0f7b3) and remote backup codex/backup-remote-shorelines (6aa251a) preserve both versions. The earlier screenshot stash is intact.

## Decisions

- Kept the upstream rule that scales each reed bed and pool about its own centre. Retained upstream tests for both reed beds and immediate voice playback. The voice request runs on the report click. The short pause after speech remains.
- Kept the local removal of the fixed channel strokes and separate region polygons. In Edge at water and habitat 10, the upstream strokes continued over dry ground. At 90 they cut through the pools. The combined map uses the animated habitat surface and the selected patch's own edge. Forecast and committed water use the same scale.
- Git combined the CSS cleanly. No duplicate event handler was needed. Corrected the README description of Skip to match the existing direct exit.
- Neither side changed the simulation, save schema, historical evidence, lab or classroom content. Historical sources were outside this comparison. Phone checks use browser emulation.
## Verification

All three commands exited successfully.

- node tests/model.cjs covered 6,208 affordable paths and 16 lab extremes.
- node tests/browser.cjs passed seven Edge viewport sizes, including dialogue timing, reed growth, camera movement, timed intro and keyboard return.
- node tests/ending.cjs passed five viewport sizes, all three outcomes and save reloads.

## Submission update

Merged 3c7fe38 into 47d01af. Kept the submission README, consolidated credits, moved image paths, asset cleanup and interactive code. Resolved map conflicts by applying the shoreline and forecast changes to the new renderer. The latest submission removed the project licence files. The earlier versions remain in Git history.
