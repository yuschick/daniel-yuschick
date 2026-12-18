# Work Order — DY Design System

_From inspection: [`reports/2026-12-16-inspection.md`](../reports/2026-12-16-inspection.md) · Written: 2026-12-16_

Reds get fixed now. Yellows get scheduled. Greens get left alone (and celebrated). Every item cites its station and evidence: no vibes-based work items. The team owns prioritization; this is the technician's recommendation.

## 🔴 Fix now (reds)

None. No station scored red.

## 🟡 Schedule (yellows)

Ordered by leverage. Item 1 goes first because it's the only place the docs currently tell readers something untrue, and because Station 9's agent context inherits the same error.

### 1. Bring the stale Figma guidance back in line with the code

- **Station:** 6, Orchestration (also 9) · **Evidence:** [verified] Disclosure's facts say "There's no controlled isOpen until something needs it" while `Disclosure.types.ts` ships `isOpen` and `onIsOpenChange`; Select's facts omit `emptyOptionText`. [reported] Logo, Announcer, Button and Popover descriptions are also known to be stale.
- **First move:** fix the six descriptions in Figma, then re-extract each component's facts through `/spec`.
- **AI assist:** the agent drafts each corrected description from the shipped `.types.ts` and spec; Daniel edits the Figma text, since descriptions are fixed at their source (`GEN-03`), never in a generated file.
- **Done when:** each docs page's "Figma guidance" matches its props table, and Station 6 finds no contradiction.
- **Effort:** S
- **Suggested timing:** this sprint (before the docs site goes public)

### 2. Add a check that facts and types name the same props

- **Station:** 6, Orchestration · **Evidence:** [verified] the Conformance stories compare styles, not prose, so nothing caught item 1.
- **First move:** extend `check-spec.js` (or a new test in `packages/react`) to parse each facts file's `PROPS:` section and fail when a public prop in the component's `.types.ts` isn't named there, or the reverse.
- **Done when:** reintroducing Disclosure's old description fails CI.
- **Effort:** M
- **Suggested timing:** this quarter

### 3. Make the lint rule for `GEN-01` match the standard, then fix the 7 suppressions

- **Station:** 5, Testing & validation · **Evidence:** [verified] the latest `@dy/evals` record finds 8 suppressions in `@dy/react`, 1 meeting `GEN-01`; the standards index says ESLint enforces `GEN-01`.
- **First move:** add a TODO or tracking issue to each of the 7 suppressions, then tighten the ESLint check to require one, so lint and scorer agree. The scorer accepts "a TODO or tracking issue" while `check-component` demands an issue: pick one wording.
- **Done when:** `pnpm score` reports 8 of 8 suppressions meeting `GEN-01`, and a bare suppression fails lint.
- **Effort:** S
- **Suggested timing:** this sprint

### 4. Run axe in light mode too

- **Station:** 3, Accessibility · **Evidence:** [verified] `preview.ts`: "Tests have no toolbar, so they always run in the default scheme"; `DEFAULT_COLOR_SCHEME` is `'dark'`.
- **First move:** add a light-scheme pass to the Storybook test run (a project or parameter that sets the color scheme global), so each story's axe check runs in both modes.
- **Done when:** CI runs every story's axe check in light and dark mode.
- **Effort:** S–M
- **Suggested timing:** this quarter

### 5. Add a visual regression net before the next token change

- **Station:** 5, Testing & validation · **Evidence:** [verified] no screenshot assertions or visual testing service anywhere in the repo.
- **First move:** prototype screenshot assertions on Button and Card stories with the browser test tooling already installed. A new service (Chromatic, Percy) is a new dependency: ask first.
- **Done when:** changing a spacing token produces a failing visual diff in CI.
- **Effort:** M
- **Suggested timing:** this quarter

### 6. Make the backlog public

- **Station:** 7, Governance & version control · **Evidence:** [verified] 0 GitHub issues, ever; the open follow-ups live in private agent notes.
- **First move:** open GitHub issues (or a public `ROADMAP.md`) for the open design system follow-ups: terminology PR, concentric radius, Figma descriptions, pattern promotions, the RSC icon question, the Card actions threshold.
- **Done when:** a reader of the repo can see what's known and planned, and `/tidy` can triage it.
- **Effort:** S
- **Suggested timing:** before launch, since the repo is the showcase

### 7. Retire `emphasis` from the props registry

- **Station:** 4, Shared language · **Evidence:** [verified] `Emphasis` is exported from `types/common.ts` and listed in `props.md` (lines 175 and 211), but no component uses it.
- **First move:** the planned terminology PR: remove or reassign `Emphasis`, and update `props.md`'s `intent` paragraph.
- **Done when:** every type in the registry is used by at least one component.
- **Effort:** S
- **Suggested timing:** this quarter

### 8. Tidy the last Figma leaks

- **Station:** 2, Best practices (and 4) · **Evidence:** [verified] 12 Popover and 1 SiteHeader `Panel` strokes unbound; raw padding on Callout and Blockquote (120, 400, 64, 96) and the 2.5px icon slots; Drawer's `Title` and `Show title` and BreadcrumbsItem's `children (current page)` aren't camelCase.
- **First move:** one Figma pass: bind the strokes, rename the three properties, and tokenize or document the offsets. Then re-extract the facts of the components it touched.
- **Done when:** the Console sweep finds 0 unbound strokes and 0 non-camelCase non-slot properties.
- **Effort:** S
- **Suggested timing:** before the next inspection

## 🔧 Access upgrades (sharper next inspection)

- **Run the generation test and the live agent test** (Stations 9 and 10): one fresh agent, only the docs and AGENTS.md, building a contact form. That's what turns the two provisional greens into confirmed ones, or shows where the context fails.
- **Deploy the docs site** (Vercel and DNS for docs.danielyuschick.com), so the next inspection can read the rendered pages and agents outside the repo can reach them.
- **Allow `gh api …/rulesets`** for this check, so the required `checks` rule can be `[verified]` rather than `[reported]`.
- **Optional:** connect a design-systems knowledge MCP (Southleft's `design-systems-mcp`) to benchmark Station 1 from a citable source instead of memory.
- **Keep the Console bridge habit:** it's what made every design-side finding `[verified]` this pass. Open the Desktop Bridge plugin at the start of each inspection.

## 🟢 Keeping the greens green

- **Station 1:** promote TableOfContents, VideoBlock and EmbedBlock through `/spec` after launch, so the Figma "Core" section and `@dy/react` stay one-to-one.
- **Station 2:** keep the Console sweep from this inspection (unbound values, default names, no auto layout) as a script `/tidy` can rerun.
- **Station 3:** add a pair to `contrast-pairs.json` with every new text or border token, as its own `$comment` asks.
- **Station 4:** keep `check-spec.js --ready` in CI; it's the naming validator.
- **Station 8:** re-score the design medium (last scored 2026-12-08) with each inspection.
- **Stations 9 and 10:** log every agent stumble during the post-launch consumer work; that log becomes the context roadmap.

## Cadence

- Re-inspect (deep, all stations): 2027-03-16
- Everyday checks to wire into CI now: axe in both schemes (item 4), facts ↔ types props (item 2), `GEN-01` lint parity (item 3); later, visual regression (item 5) and a token-fingerprint check that warns when Figma is ahead of the last sync.
- Owner of this work order: Daniel · Review: the next `/retro` or `/tidy` session.
