# Multi-Point Inspection Report — DY Design System

_Inspected: 2026-12-16 · Technician: Claude Code (Claude Opus 5.5) · Previous inspection: first inspection_
_Vehicle profile: `ds-inspection/GARAGE.md` (checked in 2026-12-16)_

## The short version

The system is in very good condition for a one-person, one-product design system. No warning light is red. Figma is the real source of truth: token values match the repo exactly, every component is documented on both sides, and Conformance stories test rendered CSS against Figma's facts. The yellows are all about the seams between those strong parts. Figma guidance that the docs render word for word has fallen behind the code (Disclosure's docs say there's no controlled `isOpen`, and there is one). There's no visual regression net, axe only runs in dark mode, and the open backlog lives in private agent notes rather than anywhere a reader of the showcase can see it. The most important next move is to re-extract the stale Figma descriptions and add a check that catches them next time, because that's the one place the docs currently tell readers something untrue.

**Overall: 78/100**: a conversation starter, not a grade. Fix the reds, schedule the yellows, re-run on a cadence.
Stations 9 and 10 are **provisional greens**: the generation test and live agent test weren't run this pass.

## Inspection sheet

|   # | Station                         | Quality      | Light |      Score |
| --: | :------------------------------ | :----------- | :---: | ---------: |
|   1 | Coverage & gaps                 | Complete     |  🟢   |       8/10 |
|   2 | Best practices                  | Sound        |  🟢   |       9/10 |
|   3 | Accessibility                   | Sound        |  🟢   |       8/10 |
|   4 | Shared language                 | Sound        |  🟢   |       8/10 |
|   5 | Testing & validation            | Sound        |  🟡   |       7/10 |
|   6 | Orchestration                   | Synchronized |  🟡   |       7/10 |
|   7 | Governance & version control    | Extensible   |  🟡   |       7/10 |
|   8 | Feedback & adoption             | Extensible   |  🟢   |       8/10 |
|   9 | Machine-readable docs & context | AI-Ready     | 🟢\*  |       8/10 |
|  10 | Agent access                    | AI-Ready     | 🟢\*  |       8/10 |
|     | **Overall**                     |              |       | **78/100** |

**Lights:** 🟢 7 green (2 provisional\*) · 🟡 3 yellow · 🔴 0 red · 0 not inspected

**Key:** 🔴 Red (0–3): broken or missing; the light is ON · 🟡 Yellow (4–7): drift or gaps; schedule a fix · 🟢 Green (8–10): healthy, no action needed · **N/I**: not inspected (no evidence access; never guessed) · \* provisional: no generation or live test this pass

## Evidence basis

- Access used this pass: design library **live through both bridges** (native Figma MCP for the page list; Figma Console MCP for whole-file sweeps of components, variables and the Screens page); code, docs sources and CI **live** in the repo; process **live** through `gh`, except branch rules (the rulesets API was denied).
- Findings tagged `[verified]`: 52 · `[reported]`: 8
- The `[reported]` findings come from earlier sessions' notes or a code comment, not from a tool this pass. None of them decides a score on its own.

## Station records

### Station 1 — Coverage & gaps: GREEN (8/10)

- Inventory: 26 core components in Figma ("Core — @dy/react") · 26 in code · 26 documented. Figma also holds 23 icon components and about 38 app patterns (sampled: everything; whole-file sweep).
- Evidence level: design live (Console bridge) · code live · docs live (sources)
- Findings:
  - [verified] The three legs line up for the core library: every one of the 26 components in `packages/react/src/components` has a Figma counterpart, a spec and facts file in `packages/react/specs`, a stories file, and a generated docs page (`ComponentDocsPage.tsx` adds props, examples, the Figma link and guidance, and the test stories). All 26 stories files call `createFigmaParameters`.
  - [verified] Tokens are fully tiered and cover every category: 9 Figma collections (Primitives 137, Theme 79, Color 64, Light 64, Foundation 28, Typography 26, Compact 11, Space 10, Shape 6) plus 2 effect styles, mirrored in `packages/tokens/src`. Primitives and Theme are hidden tiers, and the build fails if one reaches CSS (`findHiddenTokens` in `style-dictionary/verify.js`).
  - [verified] Field exists in Figma (`598:99964`) and in code only as an internal (`feat(react): add internal Field (#306)`), which matches its spec. That's deliberate, not a gap.
  - [verified] Figma-only patterns that live in the app rather than core: TableOfContents, VideoBlock, EmbedBlock (and ArticleCard, Hero, SiteHeader and others that are app-level by design). The first three are queued for promotion.
  - [verified] Against the common staple list, checkbox, radio, switch, tabs, tooltip, toast, avatar, menu, combobox and loading or skeleton states are absent. Recorded as an intentional deviation (coverage follows the product), and benchmarked from my own knowledge of Material, Carbon, Polaris and Primer: no design-systems knowledge MCP is connected.
  - [verified] Distribution: workspace-private packages at `0.0.0`, consumed through package entry points. That's deliberate for a single in-repo consumer.
- Not inspected: product needs beyond what the portfolio's pages already use.
- Deviations noted: no staple-list coverage; no npm publishing.
- First move: promote TableOfContents, VideoBlock and EmbedBlock through `/spec` once launch is done, so the Figma "Core" section and `@dy/react` stay one-to-one.

### Station 2 — Best practices: GREEN (9/10)

- Sampled: all 87 Figma component definitions (1,192 frames, whole-file sweep); Button, Select, Drawer, Popover and Disclosure source; all 26 component stylesheets; the docs page template.
- Evidence level: design live · code live · docs live (sources)
- Findings:
  - [verified] _format_ Figma craft is very clean: 0 default layer names (`Frame 12` and similar), 0 unbound solid fills, 0 unbound corner radii, and all 87 definitions have a description.
  - [verified] _format_ 196 absolutely positioned layers, all deliberate: focus rings (Anchor 30, Button 27, IconButton 27) and named decorations (`Angled panel (aria-hidden)`, `Quotation mark (aria-hidden)`). 41 of 1,192 frames have no auto layout, mostly glyph and decoration frames (Popover 13, VideoBlock 8, Icon 6).
  - [verified] _format_ Small leaks in Figma: 12 Popover `Panel` strokes and 1 SiteHeader `Panel` stroke aren't bound to a variable; Callout and Blockquote use raw padding (120, 400, 64, 96) and the field icon slots use `paddingTop=2.5`; Card's slot placeholders (Title, Content, Actions) have no text style.
  - [verified] _industry_ Code uses native platform semantics: Drawer is a `<dialog>`, Popover is a native `popover="auto"`, Select wraps a native `<select>`, Disclosure is `<details>`.
  - [verified] _org_ 0 physical properties (`margin-left`, `top:` and similar) across the 26 stylesheets; Stylelint bans hex and named colors and enforces token-only values for radius, shadow and font (`CSS-07`). The only raw `px` values are the Logo and Button pending-animation travel distances and Anchor's `0px` inline padding, which is already on the spec-nits list.
  - [verified] _org_ Standards are written as numbered rules with ✅/❌ examples, and the standards index says which ones a tool enforces and which rely on review.
- Not inspected: the rendered docs site (not deployed).
- Deviations noted: none.
- First move: bind the Popover panel stroke to `border/default` in Figma and turn the Callout and Blockquote offsets into tokens or documented layout values, then re-extract the facts.

### Station 3 — Accessibility: GREEN (8/10)

- Sampled: Drawer, Popover, Select, Disclosure (code); all 26 stories files' keyboard tests; 165 token contrast pairs × 2 modes; the descriptions of all 19 interactive Figma components · Design side: variables contrast-checked by the build; annotation layers present.
- Evidence level: design live · code live
- Findings:
  - [verified] Contrast is validated in both modes at the token level and blocks the build: `contrast-pairs.json` lists 165 pairs (4.5:1 text, 3:1 borders and focus, 1.4.3 and 1.4.11), and `style-dictionary/build.js` checks each pair for each theme in `light` and the default mode before writing anything.
  - [verified] Design and code can't disagree on contrast today: every variable in the Color, Light, Shape and Foundation collections resolves to the same alias in Figma and in `packages/tokens/src` (Console bridge diff: 0 value differences). Text tokens' descriptions carry their pass claims ("Passes 4.5:1 on sunken").
  - [verified] axe runs on every story as an error (`a11y: { test: 'error' }` in `packages/storybook-config/src/preview.ts`), cited as `A11Y-14`.
  - [verified] **Gap: axe only ever runs in dark mode.** The preview comment says "Tests have no toolbar, so they always run in the default scheme", and `DEFAULT_COLOR_SCHEME` is `'dark'`. Light-mode rendering (focus rings on sand surfaces, `forced-colors` aside) is never scanned in CI. Token pairs cover it in theory; the rendered components don't.
  - [verified] Keyboard behavior is asserted in 25 of 26 stories files (`userEvent.keyboard` or `userEvent.tab`; Announcer has none and isn't focusable).
  - [verified] The design side carries accessibility: all 19 interactive Figma components describe screen reader behavior and 18 describe keyboard behavior (CopyButton's doesn't); 133 layers are annotated with `(aria-*)` or `(role=…)`. Designers can see the contract.
  - [verified] `forced-colors` handling appears in 5 stylesheets, and Stylelint enforces system colors inside it (`CSS-08`); `prefers-reduced-motion` in 7.
  - [reported] Screen reader output is checked by hand, per the standards index; no written test plan was found.
- Not inspected: actual screen reader runs; the portfolio's page-level axe coverage (apps are out of scope).
- Deviations noted: none.
- First move: run each story's axe check in both color schemes (a second test pass or a light-mode parameter), so light mode gets the same safety net dark mode has.

### Station 4 — Shared language: GREEN (8/10)

- Swept: every prop in the 26 components' `.types.ts`; every Figma component property in the 27 facts files; token names in Figma and code; the props registry in `brain/standards/props.md`.
- Evidence level: design live (facts extracted from Figma, plus the variable sweep) · code live
- Findings:
  - [verified] One registry governs props: `props.md` defines the shared names and values (`size`, `intent`, `variant`, `isOpen`, `defaultIsOpen`, `onIsOpenChange`), and code follows it. `size` comes from the shared `Size` union in 7 of 8 places (Heading has its own `HeadingSize`); `variant` is always an `Extract`/`Exclude` of the shared `Variant`.
  - [verified] Figma properties mirror code props by name and value: Button's facts list `intent` (brand, subtle, strong), `variant` (filled, outlined, ghost), `size`, `iconLeading`, `iconTrailing` and `pendingText`, exactly the code API.
  - [verified] **Drift:** `Emphasis` (`primary | secondary | tertiary`) is still exported from `packages/react/src/types/common.ts` and still in the `props.md` registry, but no component uses it; `props.md` line 211 still says "Priority is a separate prop, `emphasis`." That's the pending terminology PR.
  - [verified] **Within Figma:** three property names break the camelCase used everywhere else: Drawer's `Title` and `Show title`, and BreadcrumbsItem's `children (current page)`. Compare Select's `showDescription`. Slot names (`Content`, `Items`, `Actions`) are PascalCase consistently, which reads as a deliberate slot convention.
  - [verified] Token names are role-based and identical across the two sides (`dy/color/text/link/default` ↔ `--dy-color-text-link-default`), because code is generated from Figma.
  - [verified] Guardrails exist: `check-spec.js --ready` validates every spec against its facts and the built tokens in CI, and the Conformance stories fail when a built component and its facts disagree.
- Not inspected: naming within the portfolio app's patterns.
- Deviations noted: PascalCase slot names in Figma.
- First move: land the `emphasis` → `variant` terminology PR (remove `Emphasis` from the registry and types, or reassign it if it's still wanted).

### Station 5 — Testing & validation: YELLOW (7/10)

- Inspected: `.github/workflows/ci.yml`, the Storybook test setup, Button's stories (Conformance cases), the 26 stories files' assertions, `@dy/evals` and its 119 log records.
- Evidence level: code live · process partly live
- Findings:
  - [verified] CI runs format, lint, types, build, tests, the skills' own tests and the spec readiness check on every PR and on main, in a single `checks` job with SHA-pinned actions.
  - [reported] Branch rules require `checks` before a merge (workflow comment and earlier notes); classic branch protection returns 404 and the rulesets API was denied, so I couldn't confirm it.
  - [verified] The tests test behavior, not just rendering: Conformance stories (`deriveConformanceCases` in `Button.stories.tsx`) measure rendered CSS against the Figma facts for every intent × variant × size, and 25 of 26 stories files drive the keyboard.
  - [verified] Evals exist for the AI era: `@dy/evals` (`pnpm score`) scores rules met, escape hatches and adoption on every PR; the latest record shows 22 of 22 enforced rules met in both `@dy/react` and `apps/portfolio`.
  - [verified] **Gap:** no visual regression testing anywhere (no `toHaveScreenshot`, `toMatchScreenshot`, Chromatic or Percy outside build artifacts). Conformance checks computed styles, which catches token drift but not layout, overflow or stacking regressions.
  - [verified] **Gap:** the scorer finds 8 suppressions in `@dy/react`, and only 1 meets `GEN-01` (reason plus a TODO or issue). The standards index says ESLint enforces `GEN-01`, so the lint rule is checking less than the standard asks: the evals see the violation, CI doesn't block it.
  - [reported] Golden prompts, the context ladder and an LLM judge for advisory rules are planned but not built.
- Not inspected: the test-runner's report output.
- Deviations noted: the full suite never runs locally, by design (CI owns it).
- First move: fix the 7 non-compliant suppressions, then make the ESLint `GEN-01` check demand what the scorer demands, so the two can't disagree again.

### Station 6 — Orchestration: YELLOW (7/10)

- Diffed: token lists (Figma Console bridge ↔ `packages/tokens/src`); Disclosure and Select guidance ↔ code; the facts → spec → story pipeline.
- Token diff: 425 Figma variables + 2 effect styles vs `packages/tokens/src` · values: **match** (0 differences across the 4 collections diffed by alias; easing arrays compared by eye) · names: **match** (generated) · design-only: none · code-only: none. Fingerprints differ for 5 of 10 collections (Color, Light, Shape, Foundation, Effects) since the 2026-12-14 sync: metadata changed in Figma (Light's descriptions, which the repo doesn't store, and scopes or similar), not values.
- Evidence level: design live (Console bridge) · code live · docs sources live
- Findings:
  - [verified] Tokens flow one way from one source: Figma → `/sync-tokens` (fingerprinted, hashed exports) → DTCG JSON → Style Dictionary → CSS, with a PR per sync (#195, #266, #274).
  - [verified] Something automated notices design ↔ code drift in components: Conformance stories compare the build against the Figma facts, and `check-spec.js` validates specs against facts in CI.
  - [verified] **Drift that reaches readers:** the docs page renders each component's Figma description as "Figma guidance". Disclosure's facts (extracted 2026-12-14) say "There's no controlled isOpen until something needs it", but `Disclosure.types.ts` ships `isOpen` and `onIsOpenChange`. Select's facts don't mention `emptyOptionText`, which `Select.types.ts` has.
  - [reported] Four more descriptions are known to be stale (Logo's `font-weight/heading` and missing `isAnimated`, Announcer's modal exception, Button's `<button>` escaping, Popover's trigger stroke override), and the Screens page draws breadcrumbs as plain frames.
  - [verified] Nothing checks that a description still matches the shipped API: the Conformance stories compare styles, not prose, and a facts re-extract only happens when someone runs `/spec`.
  - [verified] Sync is manual: the Figma free plan has no webhooks or variables REST API, so drift waits for someone to run `/sync-tokens`. Five collections are waiting now.
  - [verified] No Code Connect (unavailable on the free plan): the facts JSON is the design ↔ code bridge instead.
  - [verified] Screens page: 8,414 instances; 20 frames share a component's name (Stack, PendingIndicator), which look like layout wrappers rather than detached copies.
- Not inspected: the deployed docs (not live yet).
- Deviations noted: Figma free plan limits.
- First move: re-extract the six stale descriptions from Figma, and add a check that each facts file's PROPS line names every public prop in its `.types.ts`.

### Station 7 — Governance & version control: YELLOW (7/10)

- Inspected: AGENTS.md, the PR template, the last 8 merged PRs, the issue tracker, the spec decision records, the CI workflow.
- Evidence level: process live (except branch rules)
- Findings:
  - [verified] The contribution path is documented and actually walked: AGENTS.md's "Spec before build" (spec PR, human merge, then a separate build PR) matches the last merged PRs: #346 `docs(specs): add pendingText to Button` → #348 `Implement/button`.
  - [verified] Decisions are recorded where they're used: specs carry numbered decisions (Button's D71, D79–D84), cited in code comments and stories.
  - [verified] **Gap:** the issue tracker is empty (0 issues, ever). The open backlog (terminology PR, concentric radius, six Figma descriptions, pattern promotions, the RSC icon question) lives in the maintainer's private agent memory, so nobody reading the public showcase can see what's known or planned.
  - [verified] **Gap:** no CHANGELOG. For a single in-repo consumer, the PR history covers it, but a showcase reader has no "what changed" page. PR titles mostly follow Conventional Commits, with exceptions (`Implement/button`, `Add Vercel Web Analytics integration`, and the commit `fix/docs): vercel insights` on main).
  - [verified] Ownership is unambiguous (solo), and agents never approve or merge (AGENTS.md).
- Not inspected: the rulesets on `main` (API denied).
- Deviations noted: no semantic versioning or npm releases (single in-repo consumer, atomic changes).
- First move: move the open design system follow-ups into GitHub issues (or a public `ROADMAP.md`), so the backlog is visible and `/tidy` can triage it.

### Station 8 — Feedback & adoption: GREEN (8/10)

- Measured: `@dy/evals` log records (119, latest 2026-12-16), the promotion history of app patterns.
- Evidence level: code live
- Findings:
  - [verified] Adoption is measured on every PR, per component: the portfolio uses system components 124 times against 14 raw elements (89.9%), led by Typography (65), Card (32) and Anchor (32). The raw elements are named (4 `p`, 3 `h2`, 3 `a`, 2 `nav`, 1 `dt`, 1 `figcaption`), which turns the gap into a to-do list.
  - [verified] Product work feeds the system: patterns built in the app for launch speed were promoted to core (#280–#317: Pagination, Badge, Announcer, Disclosure, CopyButton, CodeBlock, Table, ScrollRegion and others), and three more are queued.
  - [reported] Design-side adoption was last scored on 2026-12-08 (Home at 94% of layers in system instances); the scorer's latest records cover code only.
  - [verified] This inspection had no cadence before today.
- Not inspected: external consumers (none exist).
- Deviations noted: the feedback loop is one person, so there's no support channel to audit.
- First move: put this inspection on a quarterly cadence and re-score the design medium alongside it.

### Station 9 — Machine-readable docs & context: GREEN, provisional (8/10)

- Inventoried: AGENTS.md and CLAUDE.md, `brain/standards` (7 files, permanent rule IDs), `.claude/rules` (standards loaded by file path), 27 specs + facts JSON, `@dy/tokens/manifest.json`, typed component APIs, structured Figma descriptions, the AI section in Storybook · Generation test: **not run**.
- Evidence level: code live · design live
- Findings:
  - [verified] Usage rules are phrased as rules, with IDs an agent can cite (`A11Y-14`, `CSS-07`, `GEN-01`), and the index says which a tool enforces.
  - [verified] The machine layer is generated from source: facts come from Figma, the token manifest from the build, and the props tables from the types. Figma descriptions use the same labeled sections every time (`PROPS:`, `ACCESSIBILITY:`), which the docs parser relies on.
  - [verified] That same generation carries Station 6's drift into the agent's context: an agent reading Disclosure's facts would believe there's no controlled `isOpen`.
  - [verified] There's no design-system-level `llms.txt` or published context bundle; the portfolio's `llms.txt` describes the site, not the system. All of this context is reachable only from inside the monorepo, which is enough for the only consumer today.
- Not inspected: an agent building a fresh composition from this context.
- Deviations noted: the consumer-facing context layer is deferred until after launch.
- First move: run the generation test: give a fresh agent only AGENTS.md, the standards and the docs, ask it to build a contact form with TextField, Select and Button, and log every stumble.

### Station 10 — Agent access: GREEN, provisional (8/10)

- Surfaces mapped: Claude Code in the monorepo (10 skills, 5 reviewer agents, path-loaded rules), the native Figma MCP and the Figma Console bridge (both live this pass), the Storybook AI section documenting each skill and agent · Live test: **not run**.
- Evidence level: design live · code live
- Findings:
  - [verified] Agents reach the system where the work happens: the same repo that builds the system builds the only consumer, and `/spec` and `/implement` read Figma directly (`.claude/skills/project.json` holds the file key).
  - [verified] The workflows are repeatable, documented and measured: every skill and reviewer agent has a page in `apps/docs/src/ai`, and the Metrics dashboard reads the run logs.
  - [verified] No design system MCP server and no Code Connect; nothing outside this repo can query the system.
  - [reported] The docs site isn't deployed yet (Vercel and DNS open), so the documentation isn't reachable by a browser or a web-fetching agent either.
  - [reported] The portfolio was built by agents with this context, ending at 100% rule conformance and about 90% adoption. That's strong indirect evidence of on-system output, not a controlled test.
- Not inspected: a live rebuild through the access surfaces.
- Deviations noted: consumer tooling deferred until after launch; Code Connect unavailable on the Figma free plan.
- First move: run the live test alongside Station 9's (one page rebuilt from the docs alone), and deploy the docs so the system is reachable outside the repo.

## Related course lessons

Lesson lookup used the public catalog; these are optional reading next to this report's three yellows. All are from the **AI and Design Systems** course (paid course; enrollment required; [course information](https://learn.bradfrost.com/)).

- **Station 6 drift (stale Figma guidance in the docs):** [Station 6: Orchestration](https://learn.bradfrost.com/lessons/76552067). It covers how drift between Figma, code and docs starts and how AI can assess both the assets and the process.
- **Station 5 gaps (no visual regression, a GEN-01 check weaker than the standard):** [Station 5: Testing & Validation](https://learn.bradfrost.com/lessons/76552059). It walks through missing visual regression and evals that judge AI-produced code.
- **Station 7 backlog in private notes:** [Station 7: Governance & Version Control](https://learn.bradfrost.com/lessons/76569362). It covers changelogs, issue hygiene and governance that matches reality.

## Next service

- Work order: [`ds-inspection/work-orders/2026-12-16-work-order.md`](../work-orders/2026-12-16-work-order.md)
- Recommended cadence: deep inspection quarterly; everyday checks to wire into CI: axe in both schemes (3), visual regression (5), a facts ↔ types prop check (6), a token-fingerprint check that warns when Figma is ahead of the repo (6).
- Re-inspect by: 2027-03-16
