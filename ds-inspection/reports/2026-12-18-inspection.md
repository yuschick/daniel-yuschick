# Multi-Point Inspection Report — DY Design System (re-inspection: Stations 9 and 10)

_Inspected: 2026-12-18 · Technician: Claude Code (Claude Opus 5.5) · Previous inspection: [2026-12-16](2026-12-16-inspection.md)_
_Vehicle profile: `ds-inspection/GARAGE.md` (re-confirmed 2026-12-18)_

## The short version

This pass ran the two tests the first inspection skipped, so Stations 9 and 10 are now confirmed greens instead of provisional ones. A fresh agent that could read only AGENTS.md, the standards and the docs built a contact form that is on-system: the right components, the native-validation flow the docs teach, the current Button pending API, tokens only. It type-checks, and its four lint errors are mechanical. A second agent, working in the repo the normal way, added a Speaking FAQ to the portfolio that passes lint, types, format and its tests.

What the tests turned up is the context layer's edges rather than its core. Token names can't be read anywhere in committed source; the standards speak to `packages/react`, so an app author has to infer the app's conventions from 80 pattern folders; and the Heading docs recommend a grid track that the app's Stylelint then rejects. The one design bug they found is real: a neutral Badge is invisible on a Table's striped rows, because both are `surface/raised`.

**Overall: 78/100**: a conversation starter, not a grade. Fix the reds, schedule the yellows, re-run on a cadence.
Only Stations 9 and 10 were re-run; Stations 1–8 carry their 2026-12-16 scores.

## Inspection sheet

|   # | Station                         | Quality      | Light |      Score |
| --: | :------------------------------ | :----------- | :---: | ---------: |
|   1 | Coverage & gaps                 | Complete     |  🟢   |   8/10 (†) |
|   2 | Best practices                  | Sound        |  🟢   |   9/10 (†) |
|   3 | Accessibility                   | Sound        |  🟢   |   8/10 (†) |
|   4 | Shared language                 | Sound        |  🟢   |   8/10 (†) |
|   5 | Testing & validation            | Sound        |  🟡   |   7/10 (†) |
|   6 | Orchestration                   | Synchronized |  🟡   |   7/10 (†) |
|   7 | Governance & version control    | Extensible   |  🟡   |   7/10 (†) |
|   8 | Feedback & adoption             | Extensible   |  🟢   |   8/10 (†) |
|   9 | Machine-readable docs & context | AI-Ready     |  🟢   |       8/10 |
|  10 | Agent access                    | AI-Ready     |  🟢   |       8/10 |
|     | **Overall**                     |              |       | **78/100** |

**Lights:** 🟢 7 green (0 provisional) · 🟡 3 yellow · 🔴 0 red · 0 not inspected

**Key:** 🔴 Red (0–3): broken or missing; the light is ON · 🟡 Yellow (4–7): drift or gaps; schedule a fix · 🟢 Green (8–10): healthy, no action needed · **N/I**: not inspected (no evidence access; never guessed) · † carried from 2026-12-16, not re-run this pass. Several of those stations' work-order items have since merged (#398–#403), so they'd likely move on a full re-run.

## Evidence basis

- Access used this pass: code, docs sources, specs and CI **live** in the repo; two fresh agents, each in a throwaway git worktree of main at `a7284f9`; `gh` for PR state. Design library **not live**: the Figma Console bridge was running but the Desktop Bridge plugin wasn't open, so design-side claims rest on the facts JSON extracted from Figma, not a fresh sweep.
- **Generation test (Station 9):** a general-purpose agent with a read allowlist: AGENTS.md and CLAUDE.md, `brain/standards/`, `apps/docs/src/`, each component's stories, `*.types.ts` and `index.ts`, the facts JSON and `packages/tokens/dist/`. It was barred from `apps/portfolio/`, component implementations and CSS, spec Markdown and `.claude/`. The task: a contact form with name, email, topic, message, a pending submit, and success and error feedback. The technician then ran the portfolio's ESLint, Stylelint and `tsc` on a temporary copy, and compared it with the shipped `ContactForm`.
- **Live agent test (Station 10):** a general-purpose agent with the repo as daily work sees it (CLAUDE.md, path-loaded rules, skills, specs, existing patterns), with the spec-before-build rule waived for the test. The task: a Speaking FAQ section with collapsible questions, a talk-format table with level badges and a closing callout to Contact. It ran `pnpm turbo run lint check-types --filter=portfolio`, `pnpm format:check` and the touched tests.
- Neither test's output was committed. Each lives only in its agent worktree (`.claude/worktrees/agent-*`).
- Findings tagged `[verified]`: 17 · `[reported]`: 2

## Station records

### Station 9 — Machine-readable docs & context: GREEN (8/10)

- Inventoried: AGENTS.md and CLAUDE.md, `brain/standards` (rule IDs), the docs MDX, typed component APIs, 30 facts files with labeled Figma sections, `@dy/tokens/manifest.json` (build output) · Generation test: **run, passed with minor stumbles**.
- Evidence level: code live · docs sources live · design via the extracted facts (bridge not connected this pass)
- Findings:
  - [verified] **The generation test passed.** From the allowed docs alone, the agent chose TextField, Select, Textarea, Button, Callout, Heading and Typography, and every prop it used exists. It followed the documented native-validation flow (`onInvalid` sets `errorMessage` and focuses the first invalid control, with no `noValidate`), used `isPending` with `pendingText` as the Button facts say, moved focus to a result Callout as the Callout docs describe, and used only `--dy-*` tokens. `tsc` reported no errors in its files.
  - [verified] **Lint caught four mechanical errors, and three of them came from following the docs.** `React.FormEvent` is deprecated (`@typescript-eslint/no-deprecated`). Three grid tracks failed `defensive-css/require-named-grid-lines`: the Heading docs (`Heading.stories.tsx:168`) tell readers to give a heading's track `minmax(0, 1fr)`, unnamed. Neither rule appears in `brain/standards`.
  - [verified] **Token names can't be read from committed source.** `packages/tokens/dist/` is build output, absent from a fresh checkout, and `DesignTokens.mdx` renders its tables from the manifest at runtime. The agent couldn't find any `--dy-space-layout-*` or `--dy-size-content-*` names, so the form has no measure. The live-test agent hit the same wall and fell back to grepping app CSS.
  - [verified] **The standards are written for the component library, not its consumer.** RX-10 (`mergeProps`, `cx`), RX-12 (`useResolvedId`) and TS-01's `SanitizedHTMLAttributes` name helpers that `@dy/react` doesn't export, and nothing says whether `@layer dy.react` applies to app CSS. (It does: the shipped `ContactForm` uses it.) This is the consumer-context layer GARAGE.md defers until after launch.
  - [verified] **Field's shared props are hidden.** TextField, Textarea and Select types import `FieldOwnProps` and `FieldValueProps` from `@package-internal/components/Field`, and Field has no docs page, so an agent learns the field API from story argTypes and facts.
  - [verified] **Facts still disagree with code in two known places.** `text-field.facts.json` describes `accessoryLeading`/`accessoryTrailing`, which TextField's types don't have (out of scope until `/spec field`, text-field D19, but the facts don't say so). `Select.stories.tsx` is tagged `!test` pending `/implement`.
  - [verified] **HTML entities are still in 28 of 30 facts files** (`&quot;`, `&#39;`, `&lt;`). An agent reading the JSON sees `role=&quot;group&quot;`. The cause is known: the extract runtime escapes the text, and Figma's stored text is clean.
  - [verified] **Facts point at app code.** `callout.facts.json` says "as ContactForm does", which only helps a reader who can open `apps/portfolio`.
  - [verified] **Last inspection's drift light is off.** All 18 facts re-extracts merged (#372–#389). `check-props` (#403) now runs in CI and fails when a facts description and the shipped props disagree, so the machine layer is generated from source and checked against it.
  - [verified] **The docs taught the new agent better than the app was updated.** The generated form uses `pendingText`, but the shipped `ContactForm` swaps the Button's children while pending (`ContactForm.tsx`: `{isPending ? labels.pending : labels.submit}`), which the Button facts rule out ("never changes its inline size"). That file was last changed in #321, before `pendingText` existed.
- Not inspected: a fresh Figma sweep of the descriptions (bridge closed); the rendered docs site (not deployed).
- Deviations noted: no consumer-facing context layer or design-system `llms.txt` until after launch; Field stays internal until `/spec field`.
- First move: put token names where an agent can read them without a build (a committed token reference, or the manifest listed in AGENTS.md's build note), and add a short "Using `@dy/react` in an app" section that says which standards apply outside `packages/react`.

### Station 10 — Agent access: GREEN (8/10)

- Surfaces mapped: Claude Code in the monorepo (CLAUDE.md → AGENTS.md, `.claude/rules` loading standards by path, 10 skills, 5 reviewer agents), the specs and facts, the app's README and patterns, the native Figma MCP and Figma Console bridge (bridge closed this pass) · Live test: **run, grade A−**.
- Evidence level: code live · docs sources live · design not live this pass
- Findings:
  - [verified] **The live test produced on-system work in the real tool.** A fresh agent added `SpeakingFaq` to the portfolio using the app's `Section`, `Prose` and `RichText` patterns, the `stack` composition, `@dy/react`'s Disclosure, Table, Badge, Callout, Heading and Typography, and tokens only (`--dy-space-2xl`, `-l`, `-m`, `--dy-size-prose-inline-max`). It wired the section into the Speaking page, updated its Markdown twin and tests, and finished green: lint and types 17/17, format clean, 13/13 tests in the touched files.
  - [verified] **It made spec-driven calls, not guesses.** It used independent disclosures because disclosure D10 says one never closes another, kept the Badge `neutral` because badge guidance says to use a status intent only for a status, and gave the Table a row header and the required `aria-label` from the Table spec.
  - [verified] **The system's own components clash.** A neutral Badge's fill is `--dy-color-surface-raised` (`Badge.module.css:20`), the same as the Table's striped rows (`Table.module.css:35`). Inside a Table, every other row's badge loses its pill. Neither spec warns about it. The text still carries the meaning, so it's a visual bug, not an accessibility failure.
  - [verified] **The "narrow" check isn't narrow.** `apps/portfolio/turbo.json` makes `lint` and `check-types` depend on `build`, so `pnpm turbo run lint check-types --filter=portfolio` runs `next build` and every dependency's build. That sits awkwardly with AGENTS.md's "never run the whole build locally". It worked here because 14 of 17 tasks were cached.
  - [verified] **Two first-run traps.** A fresh worktree has no built `@dy/react`, so vitest can't resolve it until something builds it. Any app test that renders a Table needs a `ResizeObserver` stub (through ScrollRegion), and `apps/portfolio/vitest.setup.mjs` has none. Nothing tells an agent about either.
  - [verified] **Consumer usage knowledge lives in long specs and in precedent.** The agent's most useful sources were the portfolio README's "Where things live" table, the spec Markdown and the existing patterns. It read types files for every prop because there's no consumer-facing component index. `apps/portfolio/AGENTS.md` holds only the generated Next.js block.
  - [verified] No design system MCP server and no Code Connect, so nothing outside this repo can query the system. This is unchanged and a noted deviation.
  - [reported] The docs site still isn't deployed (Vercel and DNS open), so the documentation isn't reachable by a browser or a web-fetching agent.
  - [reported] The workflows remain one person's, by design: a single maintainer, documented in `apps/docs/src/ai`.
- Not inspected: access from tools other than Claude Code; the Figma side of the access story (bridge closed).
- Deviations noted: consumer tooling deferred until after launch; Code Connect unavailable on the current Figma plan.
- First move: fix the Badge-on-Table clash, which needs a design decision, then add the two first-run traps (build before test, the `ResizeObserver` stub) to the app's setup and docs.

## What changed since last inspection

- **Score movement:** none. 78 → 78. Station 9 stays at 8/10 and Station 10 at 8/10, but both are now **confirmed** greens: the generation test and the live agent test ran and passed.
- **Lights turned off:**
  - Station 9's "stale Figma guidance in the agent's context" (work-order item 1): every facts file was re-extracted, and `check-props` (#403) keeps facts and types in step in CI.
  - Station 9 and 10's "no generation or live test" (the provisional asterisks).
- **New lights (none red or yellow-worthy on their own):**
  - Badge `neutral` vanishes on Table stripes (10).
  - Heading docs recommend a grid track the app's Stylelint rejects (9).
  - Token names unreadable without a build (9).
  - The app's `ContactForm` predates `pendingText` and swaps the Button's children (9).
  - The `--filter=portfolio` check builds everything; fresh-worktree and `ResizeObserver` traps (10).
- **Work-order items, 2026-12-16:** completed: 1 (stale Figma guidance), the GEN-01 check (#399), axe in both schemes (#400), visual regression (#401, #402), the facts ↔ types check (#403), the `emphasis` retirement (#398), and the generation and live tests. Still open: deploying the docs site, allowing `gh api …/rulesets`, the HTML-entity decode in the facts extract, and the optional knowledge MCP.

## Related course lessons

Lesson lookup used the public catalog. Both are from the **AI and Design Systems** course (paid; enrollment required; [course information](https://learn.bradfrost.com/)).

- **The context gaps the generation test found (token names, consumer guidance, Field's hidden props):** [Station 9: Machine Readable Docs & Context](https://learn.bradfrost.com/lessons/76569496). It covers using an agent's failures as the roadmap for the machine-readable layer.
- **Turning the live test into a habit:** [Station 10: Agent Access](https://learn.bradfrost.com/lessons/76569538). It covers the rebuild → trace → fix → re-run loop, and when an access surface outside the repo (MCP, deployed docs) becomes worth it.

## Next service

- Work order: [`ds-inspection/work-orders/2026-12-18-work-order.md`](../work-orders/2026-12-18-work-order.md)
- Recommended cadence: deep inspection quarterly. Re-run the generation test after each batch of `/spec` changes, since it takes minutes and catches context drift that no lint rule sees. Keep the same contact-form prompt so results compare.
- Re-inspect by: 2027-03-16 (full Mode 3; open the Figma Desktop Bridge plugin first)
