# GARAGE.md — DY Design System

_Checked in: 2026-12-16 · Re-confirmed 2026-12-18 (Stations 9 and 10 re-run) · Re-confirm at next inspection_

## Vehicle

- System: the DY design system (`@dy/*`), serving one product: Daniel Yuschick's portfolio site (`apps/portfolio`), which is also a public showcase of an AI-assisted design and development workflow.
- Team: one person (Daniel), design and engineering, working with Claude Code skills and cold reviewer agents · Consumers: 1 app in the same monorepo.
- Age: about two months of history; specs, tokens and components rebuilt through `/spec` and `/implement` since late October 2026. No migrations.
- Reason for service: first inspection, run before launch (the reason wasn't stated; confirm next time).

## Assets

- Design library: Figma file "Yuschick" (`HiDiGLs2OsVWyqnCo7aEjF`), Figma free plan: 3 pages (Components `594:79922`, Screens `0:1`, Assets & notes `61:617`), 87 component definitions (34 components + 53 sets: 26 core, 23 icons, the rest app patterns), 9 variable collections with 425 variables and 62 text styles. One mode per collection, so light mode is a separate collection (Portfolio Light). No library publishing on the free plan.
- Code library: React in a pnpm + Turborepo monorepo. `@dy/react` (26 components, one entry point), `@dy/tokens` (Style Dictionary 5, DTCG JSON synced from Figma by `/sync-tokens`, built to CSS with `light-dark()`), `@dy/icons`, `@dy/css`, `@dy/fonts`, `@dy/configs` (ESLint, Stylelint and TypeScript with custom `dy` rules). All workspace-private at `0.0.0`; nothing is published to npm.
- Docs: Storybook 11 in `apps/docs` (`@dy/storybook`). A generated page per component (props, examples, Figma link and guidance, test stories), plus Foundations (tokens, contrast pairs, icons, accessibility), an AI section and a Metrics dashboard. It isn't deployed yet: Vercel and DNS for docs.danielyuschick.com are still open.
- Process: GitHub PRs with a template and one required `checks` CI job; specs with numbered decisions in `packages/react/specs`; rule-ID standards in `brain/standards`; `/retro` and `/tidy` skills. No issue tracker in use (0 issues), no CHANGELOG, no CONTRIBUTING (AGENTS.md plays that role).
- AI surface: AGENTS.md (with CLAUDE.md pointing to it), `.claude/rules` loading the standards by path, 10 skills, 5 cold reviewer agents, spec facts JSON extracted from Figma, the token `manifest.json`, `@dy/evals` conformance scorer. The portfolio has an `llms.txt` route (site content, not design system). No design system MCP server and no Code Connect.

## Evidence access map

| Asset          | Access | Verified how                                                                                                                                                                                                                                                                                                                     |
| -------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design library | live   | **Both bridges.** Native Figma MCP: `get_metadata` listed the file's 3 real pages (node at a time). Figma Console MCP 2.5.2: Desktop Bridge connected to "Yuschick" after Daniel opened the plugin; `figma_execute` swept all 87 component definitions, every variable and the Screens page. Whole-file claims are `[verified]`. |
| Code library   | live   | Repo open; read components, stylesheets, stories, specs, configs and CI.                                                                                                                                                                                                                                                         |
| Docs           | live   | Storybook sources and the docs page template read from the repo. The deployed site doesn't exist yet, so the rendered pages were not viewed.                                                                                                                                                                                     |
| Process        | live   | `gh` reached PRs and issues; classic branch protection returned 404 and the rulesets API was denied, so the required `checks` rule is `[reported]` (CI file comment and earlier notes).                                                                                                                                          |

- **2026-12-18:** the Figma Console bridge server was running but the Desktop Bridge plugin wasn't open, so design-side claims for Stations 9 and 10 rest on the extracted facts JSON. The generation and live agent tests ran in throwaway git worktrees of main.

## Known symptoms

- Figma descriptions that disagree with shipped code (Disclosure, Select, Logo, Announcer, Button), each needing a facts re-extract.
- `emphasis` → `variant` terminology clean-up is pending in the shared types.
- `@dy/react` suppressions that fail `GEN-01`'s "TODO or issue" requirement.
- Patterns still in the app, to be promoted to core: TableOfContents, VideoBlock, EmbedBlock and exact-match Navigation.

## Probable greens

- Figma as the single token source, with contrast verified at build time.
- Spec-before-build with Conformance stories that test rendered CSS against Figma facts.
- Standards with permanent rule IDs, enforced by lint where possible.

## Intentional deviations

- **No npm publishing or semantic versioning.** The only consumer lives in the same monorepo and changes land atomically (AGENTS.md layout).
- **Coverage follows the product, not an industry staple list.** Components are added when the portfolio needs them; there's no checkbox, radio, tabs, tooltip or toast because no page needs one.
- **The consumer boundary (consumer AGENTS.md, shipped skills, `eslint-app` preset) is deferred until after launch** (decision of 2026-12-01).
- **Figma plan:** Professional until about 2026-12-26, then free. The file is built to free-plan limits: one mode per collection, no published library, no webhooks. No Code Connect: on 2026-12-16 Figma refused a mapping on the Professional plan ("Code connections can only be made in libraries that are in Organization or Enterprise plans"). The facts JSON is the design ↔ code bridge instead, and the 26 mappings are drafted for an upgrade.
- **Grays reach apps only through semantic tokens**; there's no public 50–950 scale.

## Scope & frame

- Stations this pass: all 10 · Scoring frame: solo maintainer, one product
- Out of scope: the portfolio's pages as product (only their use of the system is measured), content and writing.
