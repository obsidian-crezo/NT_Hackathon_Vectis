# THE MARSHES REMEMBER

THE MARSHES REMEMBER is a planned browser game about the unfinished recovery of Iraq’s Mesopotamian Marshes. The proposed experience has seasonal choices in a fictional, unnamed region, followed by historical context and a comparison with documented events. A restoration lab is also planned; it has not been built.

## Status

This repository is a documentation and design scaffold; the playable game has not been implemented. The scenario will be fictionalized, the model is not validated, and source-code and content licences are pending confirmation.

Historical evidence, model assumptions, and fictional story elements must stay distinct. The player’s decisions belong to a counterfactual scenario; they are not presented as the cause of documented events. Historical references remain **UNVERIFIED, check before citing** until checked against the source and its scope.

## Playing the game

When the prototype exists, open `index.html` in a browser. The file is not present yet. For local development, serve the project folder:

macOS:

```sh
cd /path/to/NT_Hackathon_Vectis
python -m http.server 8000
```

Linux:

```sh
cd /path/to/NT_Hackathon_Vectis
python -m http.server 8000
```

Windows PowerShell:

```powershell
Set-Location C:\path\to\NT_Hackathon_Vectis
py -m http.server 8000
```

Then open `http://localhost:8000`.

## Planned folder layout

```text
index.html       Browser entry point (planned)
style.css        Layout, colors, and motion (planned)
game.js          Rendering and turn flow (planned)
story.js         Fictional reports and dialogue (planned)
simulation.js    Model state and scenario logic (planned)
history.js       Sourced historical reveal (planned)
assets/          Landscapes and other licensed assets (planned)
data/            Observations with provenance records (planned)
tests/           Model and interaction checks (planned)
docs/            Brief, methodology, ethics, and sources
design-skill/    Reusable game-interface design guidance
archive/         Preserved material from the earlier project direction
```

## Data and sources

No observational data is currently included. Future data files must identify their source, date range, collection method, licence, verification status, and whether they are placeholders. See [DATA_PROVENANCE.md](DATA_PROVENANCE.md). The team-supplied source links are listed in [SOURCES.md](SOURCES.md); they have not yet been checked for the claims they may support.

## Model in plain terms

The planned model tracks water volume, salt mass, and a vegetation state. These equations are starting forms only; their parameters, units, boundary conditions, and links between systems still need review.

```text
V_next = V + inflow + precipitation - outflow - evaporation
C = salt mass / water volume
dN/dt = r*N*(1-N/K)
```

The population equation is **uncalibrated**. A Monte Carlo restoration lab is planned to compare strategies over shared uncertain scenarios. No model result should be called a forecast or validated estimate until validation has been completed and documented.

## What is missing

- Model validation and a comparison with a simple baseline.
- Arabic translation and review of right-to-left layouts.
- Verified observations and historical references.
- Stakeholder input from people connected to the marshes and restoration work.
- Offline and low-bandwidth support.
- A dynamic landscape and its text alternatives.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Historical claims need a source. Fictional material must be labelled.

## Licence

The source-code licence is a placeholder in [LICENSE](LICENSE). The planned content licence is described in [CONTENT_LICENSE.md](CONTENT_LICENSE.md). Neither placeholder should be treated as confirmed until the team fills in its ownership details and approves it.

## Acknowledgements

Placeholder: add contributors, community reviewers, research partners, and asset creators after they have agreed to be named.
