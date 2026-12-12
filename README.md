# THE MARSHES REMEMBER

THE MARSHES REMEMBER is a planned browser strategy game about Iraq’s Mesopotamian Marshes. It follows a fictional region through a series of seasonal decisions, then puts that story beside the real history.

**Status: Prototype in planning. The game and simulation are not built yet.**

## Where the project stands

| Part | Status |
|---|---|
| Game | Not built; this repository contains the planning documents and design guidance. |
| Simulation | Proposed equations only. The model has not been calibrated or validated. |
| Historical research | Sources still need to be checked against the claims they are meant to support. |
| Licences | Software and content licence choices are waiting for team confirmation. |

There is no `index.html` to open yet. The game is intended to use plain HTML, CSS, and JavaScript, with no backend or build step.

## The idea

Players would begin in an unnamed fictional region and make choices as conditions change from season to season. The story would later identify the Mesopotamian Marshes and distinguish the player’s imagined timeline from documented history.

The historical premise is that the Iraqi government deliberately drained much of the marshes during the 1990s. That was deliberate policy, not a water-management mistake. The claim and the dates in the project brief are **unverified** and must be checked against reliable sources before the game presents them as fact. See [the project brief](docs/PROJECT_BRIEF.md) and [the source list](SOURCES.md).

## After the headlines

The project is meant to give the marshes’ unfinished recovery more context than a simple story about water levels. Its planned narrative will connect environmental change, policy, and community life while keeping the fictional playthrough separate from the historical record. The game is not built, and no educational impact has been measured.

## Project files

| File | What it’s for |
|---|---|
| [Project brief](docs/PROJECT_BRIEF.md) | Story direction, historical context, and open questions |
| [Methodology](docs/METHODOLOGY.md) | Proposed model and a validation plan; no results yet |
| [Ethics notes](docs/ETHICS.md) | Draft guidance for handling the history and its effects |
| [Sources](SOURCES.md) | Candidate references, not yet verified for specific claims |
| [Data provenance](DATA_PROVENANCE.md) | What to record before adding observations or other data |
| [Design toolkit](DESIGN_TOOLKIT.md) | Visual direction and planned game screens |

## Working on it

There isn’t a playable build or test suite yet. When the browser entry point is added, you’ll be able to run the project from its folder with:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. For now, see [Contributing](CONTRIBUTING.md) for how to propose changes to the planning materials.

## A note on evidence

Historical figures and dates in the brief are marked **UNVERIFIED, check before citing**. Model equations are proposals, not findings or forecasts. Fictional dialogue and scenarios should be labelled as fiction, and simulated outcomes should not be presented as a replay of history.

## Credits and reuse

AI assistance was used to draft and organize project documentation. The team should review the writing and verify every historical claim. The source list is for reference; no third-party game code, images, or audio have been added. Contributor credits and licence choices still need team confirmation.

## Licence

The software licence in [LICENSE](LICENSE) and proposed content licence in [CONTENT_LICENSE.md](CONTENT_LICENSE.md) are placeholders. The team needs to confirm the choices and copyright holders before release.
