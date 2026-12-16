# Portfolio monorepo

Source of truth for every agent working in this repo (Claude Code, Copilot, Cursor and others). [`CLAUDE.md`](CLAUDE.md) only points here.

Personal portfolio for Daniel Yuschick, a design systems architect, public speaker and author. The repo is both the site and a showcase of an AI-assisted design/dev workflow, so clarity, documentation and quality matter more than speed. It is built as a design system serving a single product.

## Non-negotiables

1. **Semantic tokens only.** Never hardcode colors, spacing, type or radii. Components use the top-layer `--dy-*` tokens from `@dy/tokens`; primitives and theme roles never reach the DOM.
2. **Accessibility is the baseline.** WCAG 2.2 AA, built to the `A11Y-*` rules. They win over every other rule.
3. **Nothing ships red.** Lint, types and format pass locally, with the tests of what changed, and CI's build and full test suite pass before a merge.

Ambiguity is a question, not a guess, unless the repo already settles it. Settle what `A11Y-*`, the standards and the built components' precedent answer, choosing the simplest option and citing the source (see [`.claude/skills/_shared/references/questions.md`](.claude/skills/_shared/references/questions.md)). Ask about function, accessibility, usability or public API they don't settle, and before making a consequential decision, adding a dependency, or deviating from a standard or a precedent.

## Commands

- `pnpm install`
- `pnpm dev`
- `pnpm turbo run lint check-types build test`
- `pnpm test` (the design system test report: every package's suites and coverage; `--force` reruns all)
- `pnpm format:check` (Prettier owns formatting; don't hand-format around it)
- `pnpm score` (conformance: rules met, escape hatches and adoption, per workspace; `--log` adds a record; see [`packages/evals`](packages/evals/README.md))

After every change, run `pnpm turbo run lint check-types`, `pnpm format:check` and the tests of what you changed (for a component, `pnpm --filter @dy/react test <Name>` and `pnpm --filter @dy/storybook test <Name>`), and report failures plainly, naming what ran. Never run the whole build and test suite locally: it overloads the laptop and fails on timeouts, and CI runs everything on every PR. A local timeout is not a failure to chase, so never rerun a suite hoping it passes. Merge only when CI is green. `lint` runs ESLint and Stylelint. Before changing `turbo.json`, read the docs bundled with the installed package (`node -p "require.resolve('turbo/package.json')"`, then `docs/README.md`); Turborepo behavior varies by version.

## Layout

| Path                        | Holds                                                                                                                                                                               |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/portfolio`            | The portfolio site                                                                                                                                                                  |
| `apps/docs`                 | `@dy/storybook`: the design system docs site, one Storybook for every package; stories run as tests                                                                                 |
| `packages/react`            | `@dy/react`, the component library (single entry point, `index.ts`)                                                                                                                 |
| `packages/storybook-config` | `@dy/storybook-config`: the Storybook preview every story is written against (CSF 4), shared by `@dy/react` and `apps/docs`                                                         |
| `packages/tokens`           | `@dy/tokens`: tokens synced from Figma, built to CSS                                                                                                                                |
| `packages/icons`            | `@dy/icons`: Lucide icons synced from Figma, built to SVG files and React components                                                                                                |
| `packages/fonts`            | `@dy/fonts`: self-hosted typefaces as `@font-face` CSS and WOFF2                                                                                                                    |
| `packages/css`              | `@dy/css`: global CSS, starting with the reset                                                                                                                                      |
| `packages/evals`            | `@dy/evals`: the conformance scorer for code and Figma, and the log of records the docs dashboard charts                                                                            |
| `packages/test-runner`      | `@dy/test-runner`: the test report behind `pnpm test`, and the reporters each suite writes its results with                                                                         |
| `packages/configs`          | `@dy/configs`: ESLint, Stylelint and TypeScript configs                                                                                                                             |
| `brain/`                    | Context: Daniel's identity and voice, catalogs, coding standards                                                                                                                    |
| `content/`                  | Writing and speaking work, with its own `AGENTS.md`                                                                                                                                 |
| `.claude/skills/`           | Versioned skills: `/sync-tokens`, `/sync-icons`, `/spec`, `/implement`, `/review`, `/pr`, `/retro`, `/tidy`, `/refresh`, `/patch`; conventions in its README                        |
| `.claude/agents/`           | Versioned subagents: `spec-reviewer`, `component-reviewer`, `pattern-reviewer` (pages), `finding-reviewer` (article updates), `patch-reviewer` (dependency and code-scanning fixes) |

## Standards

Coding standards live in `brain/standards/`, one file per domain (`CSS-*`, `TS-*`, `RX-*`, `A11Y-*`, `PROP-*`, `GEN-*`) with permanent rule IDs. Claude Code loads them through `.claude/rules/` when you touch matching files; other tools should read the relevant file first. See `brain/README.md` for how the brain is layered.

- Cite rule IDs when explaining a decision or flagging a violation.
- Everything written for the repo, Figma text included, is American English (`GEN-03`). Names a third party owns, such as GitHub Actions' `cancelled()`, stay as they are.
- `A11Y-*` wins over any conflicting rule; otherwise the more specific rule wins.
- Before finishing, check the work against the Pre-Submission Checklist of each relevant file.

### Enforced vs. advisory

A rule that a tool enforces fails the build. Every rule not listed as enforced is **advisory**: it relies on review, so apply it deliberately.

| Enforced by                                            | Rules                                                                                                                                                                    |
| :----------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint (`@dy/configs/eslint`)                          | GEN-01, GEN-02, TS-06, TS-07, TS-09 (`as const` in functions), RX-04, RX-05, FS-06                                                                                       |
| ESLint, custom `dy` rules (`@dy/configs/eslint-react`) | RX-01 (display names), RX-02, RX-06, TS-01 (rest spread name), TS-05 (hook return types)                                                                                 |
| ESLint, `jsx-a11y-x` strict                            | The statically checkable part of `A11Y-*`                                                                                                                                |
| Stylelint (`@dy/configs/stylelint`)                    | CSS-01, CSS-02, CSS-07 (tokens only), CSS-08 (system colors), CSS-10, CSS-14                                                                                             |
| TypeScript                                             | TS-08 and RX-07 (invalid prop combinations), once components exist                                                                                                       |
| Token build (`@dy/tokens`)                             | No primitive or theme tokens in CSS, exact OKLCH round-trip, WCAG contrast pairs                                                                                         |
| `/implement` gates and hooks                           | The spec's exact API and tokens, FS-07 stories and props table rows, A11Y-14 keyboard stories, the scope of a build, GEN-01 suppressions, human approval of shared rules |

Judgment calls (for example `PROP-01`, `PROP-03`, `RX-08`, `RX-09`) and behavior in `A11Y-*` need a human or reviewer pass. Keyboard support is tested in Storybook, and screen reader output is checked by hand. Tests and axe checks come with each component, not before.

## Spec before build

A component, or a change to a public API, needs an approved spec before any code.

1. Run `/spec <figma-url>` to write `packages/react/specs/<component>/<component>.md` and its facts: the API (per `PROP-*` and the Shared Type Registry), anatomy and composition, states, the WAI-ARIA pattern it follows, and the tokens it uses.
2. **Stop.** The skill ends at a branch holding only the spec and its facts, and `/pr` opens its PR. When a re-spec changes the facts of a component that's already built, the branch also tags that component's stories `!test`, so `main` stays green until `/implement` rebuilds it and removes the tag. A spec is approved only when a human merges that PR into `main`. Agents never approve or merge a PR. Nothing in the file records approval: a spec has no `status` field, and `/implement` checks that it's on `main`.
3. Run `/implement <component>` to build to the spec, in a separate PR. It proves the work with deterministic gates, hooks and a cold `component-reviewer`, for 3 review rounds at most, then hands off to `/pr`, which opens a draft PR, or stops and asks if a round 3 fails. `--step` pauses after each stage, and `--staging` rehearses everything without committing, pushing or opening a PR. If the spec is wrong, stop and ask. A build may amend the spec's Markdown without a prompt. The build PR shows the diff and names any change to the contract, so merging that PR approves it. The facts never change in a build: a Figma change goes through `/spec`.

A page of `apps/portfolio` follows the same rule with a page spec, `apps/portfolio/specs/<page>.md`, approved by merging its PR. `/implement <page>` builds it like a component, and its cold `pattern-reviewer` also compares screenshots of the built page with the spec's Figma frames at 1440 and 390 (`.claude/skills/implement/references/pages.md`).

Typo fixes, dependency bumps and fully specified bug fixes don't need a spec. The test: if you'd want to argue about the approach after seeing the diff, it needed a spec first.

## Design tokens

Figma variables are the source of truth. `packages/tokens/src/` is generated by the `/sync-tokens` skill and `dist/` by the build; never edit either by hand. A token change means a change in Figma, then a sync PR.

## Icons

Figma is the source of truth for icons too: the glyph components in its Icons section. `packages/icons/src/icons.json` is generated by the `/sync-icons` skill and `dist/` by the build; never edit either by hand. An icon change means a change in Figma, then a sync PR.

## Brain and content

- `brain/` is public context. Only add facts Daniel has published himself, with a source. Never put anything private in it.
- `content/` has its own rules in `content/AGENTS.md`. Embargoed drafts go in the gitignored `content/private/`.

## Conventions not covered by rule IDs

- TypeScript runs in strict mode.
- Every theme-aware change works in light and dark mode.
- Every component ships with robust Storybook stories, documentation and test coverage.

## Working agreement

- Ask before adding a dependency.
- Plan first for anything touching more than one package.
- Small commits, one logical change each.
- Don't edit generated files or lockfiles by hand.
- Strengthen what exists before adding something new.
- When unsure about a convention, check `brain/standards/` first, then ask.
- **End every session definitively: land it or park it.** Either the work reaches a checkpoint and is committed, or the stopping point and next step are written down. Never leave work in an unrecorded state.
