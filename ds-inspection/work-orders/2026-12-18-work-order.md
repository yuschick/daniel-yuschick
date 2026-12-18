# Work Order — DY Design System

_From inspection: [`reports/2026-12-18-inspection.md`](../reports/2026-12-18-inspection.md) (Stations 9 and 10 re-run) · Written: 2026-12-18_

Reds get fixed now. Yellows get scheduled. Greens get left alone (and celebrated). Every item cites its station and evidence — no vibes-based work items. The team owns prioritization; this is the technician's recommendation.

The 2026-12-16 work order's yellows (Stations 5, 6 and 7) are not repeated here: most merged in #398–#403, and the rest stay open in [that work order](2026-12-16-work-order.md) until the next full run.

## 🔴 Fix now (reds)

None. Both re-run stations are green.

## 🟡 Schedule (yellows)

No station is yellow. The items below are the stumbles from the two agent tests: small fixes that keep 9 and 10 green as more agents rely on the context. They're ordered by leverage.

### 1. Make a neutral Badge visible on a Table's striped rows

- **Station:** 10, Agent access · **Evidence:** [verified] Badge `neutral` fill and Table even-row stripes are both `--dy-color-surface-raised` (`Badge.module.css:20`, `Table.module.css:35`); the live test's level badges lost their pill on rows 2 and 4.
- **First move:** decide in Figma whether a Badge inside a Table steps to a different surface or the stripe changes, then `/spec` the component that changes. This needs a human design call; an agent can mock both options.
- **Done when:** a Badge in a striped Table row has a visible fill in both color schemes, and the specs say so. **Effort:** S–M
- **Suggested timing:** before launch, if any page puts a Badge in a Table.

### 2. Put token names where an agent can read them without a build

- **Station:** 9, Machine-readable docs · **Evidence:** [verified] `packages/tokens/dist/` is absent from a fresh checkout and `DesignTokens.mdx` reads the manifest at runtime; both test agents had to guess or grep app CSS for layout and size tokens.
- **First move:** point AGENTS.md at the generated manifest and say it needs a build, or have `/sync-tokens` commit a plain token-name reference alongside the DTCG source.
- **Done when:** a fresh agent with no build can list every `--dy-space-layout-*` and `--dy-size-*` name. **Effort:** S
- **Suggested timing:** this month.

### 3. Say which standards apply in an app

- **Station:** 9 and 10 · **Evidence:** [verified] RX-10, RX-12 and TS-01 name helpers `@dy/react` doesn't export; nothing states whether `@layer dy.react` applies to app CSS; the live agent inferred pattern conventions from about 80 folders.
- **First move:** a short "Building in the app" section in the portfolio README (or a real `apps/portfolio/AGENTS.md` section outside the generated Next.js block). It should cover which rules apply to patterns, the app's own `cx`, the cascade layer, when a pattern renders `Section`, and the compositions. This is a small slice of the deferred consumer layer, not the whole of it.
- **Done when:** the generation test, re-run with that section in its allowlist, no longer reports consumer-standards gaps. **Effort:** S
- **Suggested timing:** this month.

### 4. Reconcile the Heading docs with the app's Stylelint

- **Station:** 9 · **Evidence:** [verified] `Heading.stories.tsx:168` recommends an unnamed `minmax(0, 1fr)` track; `defensive-css/require-named-grid-lines` fails that exact line; no standard mentions named grid lines.
- **First move:** show a named track in the Heading docs (`[content] minmax(0, 1fr)`), and add named grid lines to `brain/standards/css.md` with its rule ID, or drop the Stylelint rule.
- **Done when:** following the Heading docs word for word passes the app's Stylelint. **Effort:** S
- **Suggested timing:** next `/spec heading` or docs touch.

### 5. Update the app's ContactForm to Button's `pendingText`

- **Station:** 9 · **Evidence:** [verified] `apps/portfolio/patterns/ContactForm/ContactForm.tsx` swaps the Button's children while pending; the Button facts say a button never changes its inline size, and `pendingText` exists for this.
- **First move:** pass `pendingText={labels.pending}` and keep `children` constant. Callout facts cite this form as precedent, so it should match the docs.
- **Done when:** the submit button's width doesn't change between resting and pending. **Effort:** S
- **Suggested timing:** this sprint (pre-launch).

### 6. Decode HTML entities in the facts extract

- **Station:** 9 · **Evidence:** [verified] 28 of 30 facts files contain `&quot;`, `&#39;` or `&lt;`; Figma's stored text is clean, and the escaping happens in the extract runtime.
- **First move:** decode in `/spec`'s save step, then re-extract in one batch.
- **Done when:** `grep -l '&quot;\|&#39;\|&lt;' packages/react/specs/*/*.facts.json` returns nothing. **Effort:** S
- **Suggested timing:** before the next round of `/spec` re-extracts.

### 7. Remove the first-run traps for agents in the app

- **Station:** 10 · **Evidence:** [verified] a fresh worktree's vitest can't resolve `@dy/react` until it's built; `apps/portfolio/vitest.setup.mjs` has no `ResizeObserver` stub, which any test rendering Table needs; `apps/portfolio/turbo.json` makes `lint` and `check-types` depend on `build`, so the "narrow" check builds everything.
- **First move:** add the `ResizeObserver` stub to the app's vitest setup; say in AGENTS.md that tests need `@dy/react` built; decide whether app lint needs `build` (it likely needs only `next-env.d.ts` and the package `dist`s).
- **Done when:** a fresh worktree can run the AGENTS.md checks and an app Table test without surprises. **Effort:** S–M (read the bundled turbo `docs/README.md` before changing `turbo.json`)
- **Suggested timing:** this month.

### 8. Note the known facts ↔ code gaps where agents read them

- **Station:** 9 · **Evidence:** [verified] `text-field.facts.json` lists `accessoryLeading`/`accessoryTrailing` that the types don't have (text-field D19); `callout.facts.json` cites "as ContactForm does", an app file a docs reader can't see.
- **First move:** resolve the accessories through the planned `/spec field`; make the Callout facts describe the pattern rather than point to the app.
- **Done when:** `check-props` is green for TextField with accessories in scope, and no facts text names an app pattern. **Effort:** S (rides along with `/spec field`)
- **Suggested timing:** with `/spec field`.

## 🔧 Access upgrades (sharper next inspection)

- **Open the Figma Desktop Bridge plugin before an inspection**, so design-side claims come from a fresh sweep rather than the extracted facts (closed this pass).
- **Deploy the docs site** (Vercel and DNS for docs.danielyuschick.com), carried from 2026-12-16. It makes the system reachable outside the repo and lets the next inspection read rendered pages.
- **Allow `gh api …/rulesets`**, carried from 2026-12-16.

## 🟢 Keeping the greens green

- **Station 9:** `check-props` in CI keeps facts and types in step. Re-run the generation test, with the same contact-form prompt and allowlist, after each batch of `/spec` changes, and treat its context-gaps list as the backlog.
- **Station 10:** re-run a live agent test before launch on whatever page lands next, and log stumbles to `/retro`.

## Cadence

- Re-inspect (deep, all stations): 2027-03-16
- Everyday checks to wire into CI now: an entity check on facts files (item 6) once the decode lands
- Owner of this work order: Daniel · Review: the next `/retro`
