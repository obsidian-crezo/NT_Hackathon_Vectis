# Repository fix-up notes

## Completed

- Replaced the old root README with a project overview for THE MARSHES REMEMBER.
- Archived the former Blind Spot README, design toolkit, design skill, Instagram patterns, and historical setup notes under `archive/blind-spot/`.
- Added the game-specific design toolkit, skill, and `game-ui-patterns.md` reference.
- Rebuilt `RESOURCES.md` with compatibility classifications for the planned vanilla HTML/CSS/JS game.
- Added the project brief, methodology, ethics draft, sources ledger, provenance template, contributor guidance, notices, licence placeholders, changelog, citation metadata, and ignore rules.

## Pending team decisions

- Fill in copyright holders and year in `LICENSE` and `CONTENT_LICENSE.md`; confirm the proposed MIT and CC BY 4.0 terms before release.
- Complete author details in `CITATION.cff`.
- Review the draft in `docs/ETHICS.md` with the team and, where possible, people connected to the marshes and restoration work.
- Review every historical claim, date, number, and candidate source in `docs/PROJECT_BRIEF.md` and `SOURCES.md`. They remain unverified; no source was treated as evidence merely because its link responds.
- Confirm repository star counts, commit dates, license metadata, and upstream link status as a point-in-time snapshot before relying on them.
- Confirm resource compatibility and check asset-specific licensing before copying fonts, code, images, or other material.
- No playable implementation, data files, or validation results were created.

## Resource exclusions and limits

Existing repository rows were retained as requested. React/build-dependent rows remain in the tables with a `Not suitable (requires React or a build step)` classification. Impeccable is also classified unsuitable for game runtime because its Rust engine and Node installer add tooling; its repository license is listed as Apache-2.0. The Meta Story ad-guidance link was removed. Candidate repositories excluded for archive, maintenance, or license metadata issues are recorded in `RESOURCES.md`.

## Checks

- The skill is under 500 lines.
- External resource and source links and local Markdown links still need verification; HTTP availability does not verify factual support.
- A skill-format validator was not found or run.
- The stack-keyword scan found mentions in `RESOURCES.md` classifications/use notes, `docs/ETHICS.md`, and the archived Blind Spot files. The resource matrix intentionally names incompatible stacks; archived files are historical. No game runtime files exist yet.
- No commit was created.
