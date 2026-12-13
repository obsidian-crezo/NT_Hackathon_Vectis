# The Marshes Remember

A short browser strategy game inspired by the Mesopotamian Marshes of southern Iraq. Run a fictional wetland office for eight seasons, then learn about the place behind the story. A separate restoration lab lets you compare model scenarios.

![Campaign map with seasonal decisions and wetland indicators](docs/gameplay.png)

## Play locally

Open `index.html` in a browser, or run `python -m http.server 8000` from the project folder and visit `http://localhost:8000`. The game uses plain HTML, CSS and JavaScript. Save slots are stored in your browser. Audio starts muted.

Drag the historical map to pan, scroll or pinch to zoom, and press `/` to hide or restore the interface. Keyboard controls include arrow keys and `+`/`−`. Overview frames Iraq. Wetlands returns to the marshes. Both use the same camera and registered August 2004 satellite imagery. Select a numbered region to inspect it. Layers switches between illustrative habitat and the source image. The campaign overlays are illustrative renderings of game indices.

Deferring work adds an overdue repair. Each outstanding repair costs one water and one habitat point each following season. A funded works order clears one repair for the next season. Older saves retain their original rules.

The final ledger charts all eight seasons. Its recovery target is a game benchmark. The lab starts from its demonstration baseline unless you choose to use the completed campaign’s values.

## After the Headlines

The campaign asks what recovery looks like once public attention moves on. Its dialogue and resource values are fictional. The lab uses illustrative indices and has not been calibrated or validated. See [sources](SOURCES.md) and [model notes](docs/METHODOLOGY.md).

AI assisted with implementation, writing and the illustrated office. See [asset credits](assets/CREDITS.md). [Software](LICENSE) and [content](CONTENT_LICENSE.md) licence choices remain pending team confirmation.

## Development checks

Run `node tests/model.cjs` to check every campaign path and the lab's extreme inputs. The browser suite uses Playwright Core and Edge. In PowerShell, with Node and Edge installed:

```powershell
$tools = Join-Path $env:TEMP 'marshes-browser-tools'
npm install --prefix $tools playwright-core --no-audit --no-fund
$env:NODE_PATH = Join-Path $tools 'node_modules'
$env:MARSHES_URL = 'http://localhost:8000' # with the local server running
node tests/browser.cjs
```

The browser suite covers seven viewport sizes, including 390 × 844 and 844 × 390, and checks the opening, camera, decisions, saves, results and CSV export. Human playthrough timing and a full accessibility review remain pending.


## V6 changes

- Continuous map with local, registered NASA imagery at three resolutions and a persistent camera.
- Desk letter with camera focus, envelope lift, paper unfold and ink reveal. Chair, window and journal observations stay in the office.
- Flowing water, swaying reeds, exposed mud, click ripples, decision particles and optional sound cues. Terrain and habitat graphics share the map projection.
- Four original illustrated portraits, compact map controls and a collapsible mobile report.
- Campaign choices, saved runs, historical evidence and the restoration lab retain their existing data and rules.


## Classroom and submission

Use the [classroom guide](classroom.html) for a short lesson, reading alternative and an optional browser-only knowledge check. Public learning impact has not been measured. The [human pilot protocol](docs/PLAYTEST.md) and [submission handoff](docs/SUBMISSION.md) are ready for team review.
