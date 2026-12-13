# The Marshes Remember

V9 is a short browser strategy game inspired by the Mesopotamian Marshes of southern Iraq. Run a fictional wetland office for eight seasons, then learn about the place behind the story. A separate restoration lab lets you compare model scenarios.

![Campaign map with seasonal decisions and wetland indicators](docs/gameplay.png)

## Play locally

Open `index.html` in a browser, or run `python -m http.server 8000` from the project folder and visit `http://localhost:8000`. The game uses plain HTML, CSS and JavaScript. Save slots are stored in your browser. Sound starts enabled after interaction and follows your saved settings.

Drag the historical map to pan, scroll or pinch to zoom, and press `/` to hide or restore the interface. Keyboard controls include arrow keys and `+`/`−`. Overview frames Iraq. Wetlands returns to the marshes. Press 1–3 to preview an order and Enter to confirm it. Both map shortcuts use the same camera and registered August 2004 satellite imagery. Select a named marsh tag or use the region selector to inspect a zone. Layers switches between illustrative habitat and the source image. The campaign overlays are illustrative renderings of game indices.

Deferring work adds an overdue repair. Each outstanding repair costs one water and one habitat point each following season. A funded works order clears one repair for the next season. Older saves retain their original rules.

The final ledger charts all eight seasons. Its recovery target is a game benchmark. The lab starts from its demonstration baseline unless you choose to use the completed campaign’s values.

## After the Headlines

The campaign asks what recovery looks like once public attention moves on. Its dialogue and resource values are fictional. The lab uses illustrative indices and has not been calibrated or validated. See [sources](SOURCES.md) and [model notes](docs/METHODOLOGY.md).

AI assisted with programming, interface design, writing, research synthesis, testing and the illustrated office. See [asset credits](assets/CREDITS.md). [Software](LICENSE) and [content](CONTENT_LICENSE.md) licence choices remain pending team confirmation.

## Development checks

Run `node tests/model.cjs` to check every campaign path and the lab's extreme inputs. The browser suite uses Playwright Core and Edge. In PowerShell, with Node and Edge installed:

```powershell
$tools = Join-Path $env:TEMP 'marshes-browser-tools'
npm install --prefix $tools playwright-core --no-audit --no-fund
$env:NODE_PATH = Join-Path $tools 'node_modules'
$env:MARSHES_URL = 'http://localhost:8000' # with the local server running
node tests/browser.cjs
node tests/ending.cjs
```

The browser suite covers seven viewport sizes, including 390 × 844 and 844 × 390, and checks the opening, camera, decisions, saves, results and CSV export. Human playthrough timing and a full accessibility review remain pending.


## Classroom and submission

Use the [classroom guide](classroom.html) for a short lesson, reading alternative and an optional browser-only knowledge check. Public learning impact has not been measured. The [human pilot protocol](docs/PLAYTEST.md) and [submission handoff](docs/SUBMISSION.md) are ready for team review.

## After the Headlines

[Watch the ending demo](docs/ending-demo.mp4) · [Release checks](docs/RELEASE-AUDIT.md)

Finish the eighth season to see the 25-second film. Pause or open Transcript to read at your own pace. Skip opens the results immediately. If you watch to the end, select Continue to open Legacy. Select a season on the chart, inspect its order in Decisions, then compare independent dates in History. Choose Replay film in the header to watch again. After the Headlines links to the lab and classroom. The video above shows the earlier ending interface.

Set MARSHES_SCREENSHOTS to a local folder before running the ending suite to keep its captures. The suite runs offline with locally installed Edge and playwright-core.
