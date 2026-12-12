# Curated design resources for THE MARSHES REMEMBER

Repository metrics below are **snapshot, Dec 12, 2026**. Star counts can change. Last commit dates are from each default branch and are shown in UTC. Compatibility is assessed against this project’s browser-only, vanilla HTML/CSS/JavaScript constraints. “Usable with adaptation” means use the ideas or selected assets without adding the upstream app or its build tool to the game.

## Top 5 Picks

1. [Radix Colors](https://github.com/radix-ui/colors) — **Usable as-is (static CSS/JS).** Copy selected CSS color scales into the game’s own semantic tokens.
2. [Fontsource](https://github.com/fontsource/fontsource) — **Usable with adaptation.** Self-host chosen font files as static assets and check that font’s individual license before use.
3. [Motion](https://github.com/motiondivision/motion) — **Usable with adaptation.** Its JavaScript API can support small interactions without a framework; keep the game’s default path working without remote services.
4. [Variant Design Skill](https://github.com/YuqingNicole/variant-design-skill) — **Usable with adaptation.** Use its direction-comparison workflow during design; do not add its tooling to the runtime.
5. [Prompt Engineering Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) — **Usable as-is (static CSS/JS).** Read the documentation for prompt structure; it adds no game dependency.

## Design Systems

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Adobe Spectrum Web Components](https://github.com/adobe/spectrum-web-components) | Spectrum Web Components. | 1,585 | 2026-12-11 | Apache-2.0 | TypeScript; Web Components | Usable with adaptation | Study component states and design-system documentation. Implement needed patterns in project CSS/JS instead of importing the package. |
| [Primer React](https://github.com/primer/react) | An implementation of GitHub’s Primer Design System using React. | 3,953 | 2026-12-11 | MIT | TypeScript; React | Not suitable (requires React or a build step) | Reference its design-system documentation only; its component implementation does not fit the runtime. |

## UI Components

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Radix Primitives](https://github.com/radix-ui/primitives) | Open-source UI primitives for high-quality, accessible design systems and web apps. | 19,778 | 2026-12-11 | MIT | TypeScript; React | Not suitable (requires React or a build step) | Read accessibility and interaction guidance, then implement decision cards and controls in plain HTML/JS. |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Composable, accessible components with thoughtful defaults that teams can customize and own. | 130,488 | 2026-12-07 | MIT | TypeScript; React, Tailwind CSS | Not suitable (requires React or a build step) | Do not copy its component runtime into this project. Its visual examples can be read as references. |
| [Headless UI](https://github.com/tailwindlabs/headlessui) | Completely unstyled, fully accessible UI components designed to integrate with Tailwind CSS. | 28,861 | 2026-04-13 | MIT | TypeScript; React, Vue | Not suitable (requires React or a build step) | Use its interaction ideas as references; implement accessible controls directly in the game. |

## Motion

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Motion](https://github.com/motiondivision/motion) | A modern animation library for React and JavaScript. | 36,329 | 2026-12-11 | MIT | TypeScript; React, JavaScript, Vue | Usable with adaptation | The JavaScript API may be loaded as a browser module or omitted; prefer CSS/vanilla JS for simple transitions and support reduced motion. |
| [React Spring](https://github.com/pmndrs/react-spring) | A spring-physics-based React animation library. | 29,381 | 2026-12-01 | MIT | TypeScript; React | Not suitable (requires React or a build step) | Use only as a motion-design reference; do not add its React runtime. |

## Typography and Color

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Fontsource](https://github.com/fontsource/fontsource) | Self-host open-source fonts in neatly bundled npm packages. | 6,329 | 2026-12-12 | MIT | TypeScript; font packages | Usable with adaptation | Use selected font files as local assets rather than installing a package. Check the individual font’s license in its package metadata. |
| [Oriz Design](https://github.com/chirag127/oriz-design) | Browser-based tools for palettes, gradients, contrast, type scales, and font pairs. | 0 | 2026-12-11 | MIT | TypeScript; browser tool | Not suitable (requires React or a build step) | This is a separate design utility, not part of the game. Its palette and contrast ideas can be reviewed without adding the app. |
| [Radix Colors](https://github.com/radix-ui/colors) | A color system with accessible scales. | 1,774 | 2025-12-17 | MIT | TypeScript; CSS color scales | Usable as-is (static CSS/JS) | Copy only the static CSS values needed, then check contrast on the actual game screens. |

## Agent Skills and Plugins

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Design vocabulary and review tools for coding agents. | 125,742 | 2026-12-12 | Apache-2.0 | Rust engine; Node-based installer | Not suitable (requires React or a build step) | License is Apache-2.0, but its installer and compiled Rust engine do not fit the no-install game constraint. Keep only as a reference. |
| [Variant Design Skill](https://github.com/YuqingNicole/variant-design-skill) | Codex and Claude Code skill that turns one brief into three comparable design directions. | 50 | 2026-12-12 | MIT | JavaScript; agent skill | Usable with adaptation | Borrow the compare-directions workflow; do not add the skill’s helpers to the browser runtime. |
| [Awesome Agent Skills](https://github.com/junminhong/awesome-agent-skills) | Curated directory of agent skills, resources, and tools for several coding agents. | 22 | 2026-12-08 | MIT | Markdown / links | Usable with adaptation | Use as a discovery index only. Review each upstream skill and its license before use. |

## Social / Instagram Templates

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Seamless](https://github.com/alok722/seamless) | Local-first browser app for panorama carousels, with text, photos, stickers, templates, and aligned slide export. | 1 | 2026-12-11 | MIT | TypeScript; local PWA | Not suitable (requires React or a build step) | Social carousel tooling is outside the game’s interface and runtime scope. The row is retained from the earlier resource list. |

## Prompt Libraries

| Name | Description | Stars (snapshot, Dec 12, 2026) | Last commit (snapshot, Dec 12, 2026; UTC) | License | Language / stack | Game compatibility | Useful for |
|---|---|---:|---|---|---|---|---|
| [Awesome Prompt Library](https://github.com/moustafarhat/awesome-prompt-library) | Structured, copy-ready prompts organized into categories for multiple AI tools. | 5 | 2026-12-12 | CC0-1.0 | Python; Markdown / prompt collection | Usable with adaptation | Adapt prompts for game-writing or interface design; do not treat generated historical content as evidence. |
| [Superdesign Prompts](https://github.com/superdesigndev/superdesign-prompts) | Usage-ranked UI design prompts with full design specs and live previews. | 103 | 2026-08-03 | MIT | Python; prompt data and previews | Usable with adaptation | Use as design-process examples only; adapt them to a historical strategy game and static implementation. |
| [Prompt Engineering Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) | Guides, papers, lessons, notebooks, and resources for prompt engineering and AI agents. | 80,719 | 2026-03-11 | MIT | MDX; documentation | Usable as-is (static CSS/JS) | Read the prompt-structure documentation. Do not use prompts to invent historical facts or validation results. |

## Excluded during curation

- `primer/design` is archived.
- Shopify’s `polaris-react-archive` is archived and has no recognized SPDX repository license.
- `google/fonts`, `openai/skills`, `anthropics/skills`, and `vercel-labs/agent-skills` have no recognized repository-level license in GitHub metadata.
- `robertvanliew/swipe` has no recognized repository-level license.
- `microsoft/fluentui` returned `NOASSERTION` for its repository license.

These entries were excluded rather than added as rows. Existing listed rows remain, including resources that are unsuitable for the game.

## Method and limits

- Candidate discovery used GitHub search and repository pages. Stars, default-branch commit dates, license metadata, and archive status were checked on Dec 12, 2026.
- Rows are ordered by default-branch commit date, newest first. “Snapshot, Dec 12, 2026” applies to both stars and commit dates.
- A repository’s license does not automatically cover every font, prompt, image, or other asset it contains. Check the individual asset terms.
- “Usable with adaptation” can mean using a design reference or copying a small, licensed static asset. It does not mean adding the upstream app or build pipeline to the game.
- No listed resource has been adopted as a dependency. No visual, security, or project-specific compatibility audit was performed beyond the checks described above.
