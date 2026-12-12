# Verification report

Checked on 2026-12-12. This pass did not add game features, stage files, commit, or alter the archive. One clear README status overstatement was corrected; the MIT licence placeholder was made explicit pending confirmation.

## Inventory

24 files checked, excluding `.git/`: 0 game files, 11 general docs, 4 legal/citation files, 2 active design-skill files, 6 archived files, and 1 configuration file. There are no unclassified files. The six archived files are preserved old Blind Spot materials. No active unarchived file appears to be a leftover project artifact.

| File | Classification |
|---|---|
| `.gitignore` | Configuration |
| `CHANGELOG.md` | Doc |
| `CITATION.cff` | Legal/citation |
| `CONTENT_LICENSE.md` | Legal |
| `CONTRIBUTING.md` | Doc |
| `DATA_PROVENANCE.md` | Doc |
| `DESIGN_TOOLKIT.md` | Doc |
| `LICENSE` | Legal |
| `NOTICE.md` | Legal/notices |
| `README.md` | Doc |
| `RESOURCES.md` | Doc |
| `SETUP_NOTES.md` | Doc |
| `SOURCES.md` | Doc |
| `archive/blind-spot/legacy-DESIGN_TOOLKIT.md` | Archived old Blind Spot file |
| `archive/blind-spot/legacy-README.md` | Archived old Blind Spot file |
| `archive/blind-spot/README.md` | Archive index |
| `archive/blind-spot/SETUP_NOTES-history.md` | Archived old Blind Spot file |
| `archive/blind-spot/design-skill/SKILL.md` | Archived old Blind Spot skill |
| `archive/blind-spot/design-skill/references/instagram-patterns.md` | Archived old Blind Spot reference |
| `design-skill/SKILL.md` | Active design-skill file |
| `design-skill/references/game-ui-patterns.md` | Active design-skill reference |
| `docs/ETHICS.md` | Doc |
| `docs/METHODOLOGY.md` | Doc |
| `docs/PROJECT_BRIEF.md` | Doc |

## Game status honesty

None of `index.html`, `style.css`, `game.js`, `story.js`, `simulation.js`, or `history.js` exists. The README says the project is a documentation/design scaffold, the playable game is not implemented, and the model is not validated. The brief says there is no playable game or validated model. Methodology says no calibration, holdout test, or validation result has been completed. SETUP_NOTES says no playable implementation or validation results were created. These statements are accurate for this repository at this check.

The README opening had described it as an existing “browser game” and said “Players make seasonal choices” and “A planned restoration lab will let players compare strategies.” That implied existing functionality and conflicted with the explicit scaffold status. It now reads: “THE MARSHES REMEMBER is a planned browser game about the unfinished recovery of Iraq’s Mesopotamian Marshes. The proposed experience has seasonal choices in a fictional, unnamed region, followed by historical context and a comparison with documented events. A restoration lab is also planned; it has not been built.”

Other matches describe future or hypothetical features, accessibility checklist items, or fictional narrative constraints; none claim the game currently runs. No further change was needed.

## Blind Spot leftovers outside archive

Matches were searched case-insensitively; the archive was excluded from the search and left untouched.

| File and line | Match | Assessment |
|---|---|---|
| `CHANGELOG.md:5` | “Renamed from Blind Spot.” | Accurate historical changelog note; retained. |
| `README.md:18,25,32` | `NT_Hackathon_Vectis` in example directory paths | Repository folder name in setup commands, not project identity; retained. |
| `RESOURCES.md:51` | “Social / Instagram Templates” | A required retained resource category with one legacy resource row, not active game design guidance; retained. |
| `SETUP_NOTES.md:6` | “former Blind Spot README…” | Accurate archive history; retained. |
| `SETUP_NOTES.md:30` | “archived Blind Spot files” | Accurate description of the historical scan; retained. |

No active file incorrectly identifies THE MARSHES REMEMBER as Blind Spot. The terms `hackathon website` and `instagram` had no further matches outside the retained resource category and archived files.

## Links

All 21 Markdown files were scanned for local Markdown link paths and headings. No broken local targets were found. This includes the archived Markdown: no link there points outside `archive/blind-spot/`.

External links in the requested files were fetched with HTTP HEAD requests during this pass:

| URL | Result |
|---|---|
| https://github.com/radix-ui/colors | HTTP 200 |
| https://github.com/fontsource/fontsource | HTTP 200 |
| https://github.com/motiondivision/motion | HTTP 200 |
| https://github.com/YuqingNicole/variant-design-skill | HTTP 200 |
| https://github.com/dair-ai/Prompt-Engineering-Guide | HTTP 200 |
| https://github.com/adobe/spectrum-web-components | HTTP 200 |
| https://github.com/primer/react | HTTP 200 |
| https://github.com/radix-ui/primitives | HTTP 200 |
| https://github.com/shadcn-ui/ui | HTTP 200 |
| https://github.com/tailwindlabs/headlessui | HTTP 200 |
| https://github.com/pmndrs/react-spring | HTTP 200 |
| https://github.com/chirag127/oriz-design | HTTP 200 |
| https://github.com/pbakaus/impeccable | HTTP 200 |
| https://github.com/junminhong/awesome-agent-skills | HTTP 200 |
| https://github.com/alok722/seamless | HTTP 200 |
| https://github.com/moustafarhat/awesome-prompt-library | HTTP 200 |
| https://github.com/superdesigndev/superdesign-prompts | HTTP 200 |
| https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq | HTTP 200 |
| https://whc.unesco.org/en/list/1481/ | HTTP 403 |
| https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink | HTTP 200 |
| https://www.nature.com/articles/s41598-026-61808-9 | HTTP 200 |
| https://link.springer.com/article/10.1007/s10661-023-12168-8 | HTTP 200 |

README’s `http://localhost:8000` is a local server example, not an external reference. HTTP response status establishes reachability only, not that a repository’s metadata is current or that a source supports a historical claim. In particular, the UNESCO page returned 403, so its page content was not inspected.

## Framework and build-tool search

Searched outside the archive for React, Next.js, Tailwind, npm, package.json, webpack, vite, bundler, node_modules, import, require, and export. Matches are resource descriptions/classifications, ignore rules, a generic design term, or proposed test language; none indicates a framework being used by the game.

| File and lines | Match context |
|---|---|
| `.gitignore:5` | `node_modules/` ignore entry |
| `RESOURCES.md:17-18,24-26,32-33,39-40,47,55` | Upstream resource stack descriptions and explicit runtime compatibility notes |
| `SETUP_NOTES.md:23` | Explains incompatible resources are not for runtime |
| `design-skill/references/game-ui-patterns.md:25,46` | “require” in ordinary prose (“do not require drag gestures”; “only when it works”) |
| `docs/PROJECT_BRIEF.md:5,29` | “require” in document reconstruction / review requirement; “export” in “exported” conversation material |
| `CONTENT_LICENSE.md:5` | “Third-party assets keep their own licence and attribution requirements” |
| `DATA_PROVENANCE.md:10` | Dataset attribution requirement |
| `docs/METHODOLOGY.md:20,35` | “required” language about model inputs and reproducibility |

No `package.json`, webpack, Vite, Next, PostCSS, or Tailwind config was found. No planned game files exist yet, so there is no game package manifest or build configuration. This is a repository check, not a check of code that has not been created.

## Numbers and historical claims

Documentation numbers were reviewed in context. In `docs/PROJECT_BRIEF.md`, the 1990s and 1991 drainage timing, post-2003 restoration, 15,000–20,000 km², 750 km² in summer 2002, January 2026 report attribution, 170,000 displaced since 2018, 76%, 86%, 40%, and the 2026 study are explicitly labelled unverified. The 8–12 turn count is identified as a handoff proposal, not a measured result. The possible old prototype values are described as fictional/arbitrary and not approved game parameters.

`docs/METHODOLOGY.md` labels the 2000–2015 calibration and 2016–2023 holdout periods as a plan only; formulae and variables are described as proposed and uncalibrated. UI measurements such as 360 px, 44 px, and 4.5:1 are design/accessibility requirements, not historical measurements. Resource star counts and dates are explicitly identified as Dec 12, 2026 snapshots. No unlabelled historical number was found in active docs.

The drainage is explicitly described in `docs/PROJECT_BRIEF.md:15` and `docs/ETHICS.md:9` as deliberate policy, not a water-management mistake. That description remains unverified pending historical source review.

## Licences and placeholders

- `LICENSE` contains `[YEAR]` and `[COPYRIGHT HOLDER]`; it now explicitly says the MIT text is a placeholder pending confirmation of both the holder and licence choice.
- `CONTENT_LICENSE.md` calls CC BY 4.0 a planned licence and says it is not a confirmed grant; it has copyright placeholders.
- `NOTICE.md` has no asset rows (only the table header).
- `CITATION.cff` has TODO author metadata and bracketed name placeholders. No real author or copyright holder is supplied.
- MIT and CC BY 4.0 are proposed placeholder choices, not confirmed team decisions.

## Git state

`git status`:

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   README.md

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.gitignore
	CHANGELOG.md
	CITATION.cff
	CONTENT_LICENSE.md
	CONTRIBUTING.md
	DATA_PROVENANCE.md
	DESIGN_TOOLKIT.md
	LICENSE
	NOTICE.md
	RESOURCES.md
	SETUP_NOTES.md
	SOURCES.md
	archive/
	design-skill/
	docs/

no changes added to commit (use "git add" or "git commit -a")
```

`git log -3 --oneline`:

```text
321d2b2 Initial commit
```

This is the current state after the verification wording fixes; no files were staged, committed, or reverted.

## Changes made in this pass

- `README.md` — corrected its opening paragraph to describe the game as planned and the restoration lab as not built; the prior wording implied existing gameplay.
- `LICENSE` — added an explicit pending-confirmation placeholder note because the MIT boilerplate alone could be mistaken for a finalized licence grant.
- `VERIFICATION_REPORT.md` — created this requested record of checks and results.

## Could not verify / unresolved

- Historical claims and the contents of sources were not independently validated; link status alone is insufficient. The UNESCO source returned 403.
- GitHub stars, commit dates, licenses, maintenance status, and descriptions in `RESOURCES.md` were not re-queried as repository metadata in this pass; this pass checked URL status only.
- No game implementation exists, so runtime behavior, simulation execution, accessibility in a rendered UI, and restoration-lab operation cannot be checked.
- A skill-format validator was not located or run in this pass.

No other clear in-scope mistake was found. The archive was not changed.
