# The Marshes Remember

A short browser strategy game inspired by the Mesopotamian Marshes of southern Iraq. Run a fictional wetland office for eight seasons, then learn about the place behind the story. A separate restoration lab lets you compare model scenarios.

## Play locally

Open `index.html` in a browser, or run `python -m http.server 8000` from the project folder and visit `http://localhost:8000`. The game uses plain HTML, CSS and JavaScript. Save slots are stored in your browser. Audio starts muted.

## After the Headlines

The campaign asks what recovery looks like once public attention moves on. Its dialogue and resource values are fictional. The lab uses illustrative indices and has not been calibrated or validated. See [sources](SOURCES.md) and [model notes](docs/METHODOLOGY.md).

AI assisted with implementation, writing and the illustrated office. See [asset credits](assets/CREDITS.md). [Software](LICENSE) and [content](CONTENT_LICENSE.md) licence choices remain pending team confirmation.

The campaign rules were checked across all 6,561 choice sequences. A scripted Edge smoke test covered the campaign, saves, reveal, lab and replay at window sizes targeting 360, 390, 768 and 1440 pixels. Human playthrough timing and a full accessibility review are pending.
