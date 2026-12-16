# `@dy/evals`

Measures how well work follows the design system, in code and in Figma, and keeps every measurement so it can be charted over time. It's the first rung of the eval ladder: the deterministic scorer that golden prompts, the context ladder and the docs dashboard will build on.

```sh
pnpm score                                   # score every workspace and print the report
pnpm score --path packages/react/src/components/Button
pnpm score --log                             # also add the record to packages/evals/log
pnpm score --json                            # print the record instead of the report
pnpm score --help
```

```text
portfolio (apps/portfolio): 126 files, 5141 lines
  Rules met:       22 of 22 (100%), 0 violations
  Escape hatches:  1, 1 meet GEN-01
  Adoption:        96% (54 system, 2 raw)
    Raw: a ×1, nav ×1
  Suppressed: defensive-css/require-named-grid-lines ×1
```

## What it measures

Every score has the same three measures, in code and in design, so the two can sit on one chart.

| Measure        | In code                                                                                                                                                                              | In Figma                                                                                                                                                                               |
| :------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rules met      | Each standard a tool enforces (AGENTS.md's "Enforced vs. advisory" table) is one check, met with zero violations. The rate is checks met over checks that apply to the files scored. | Each kind of value a token should supply (color, spacing, radius, type, effects) is one check, met when every value of that kind is bound to a variable or a style. A zero needs none. |
| Escape hatches | Every lint and type suppression, with its rules and its reason, and whether it meets GEN-01: the exact rule, why, and a TODO or tracking issue.                                      | Detached instances, and instances whose look was overridden. Text, component properties and size are the instance's API, so they don't count. An annotation counts as the reason.      |
| Adoption       | Elements written with a `@dy/react` component, over those plus raw elements a component exists for (`<button>` → `Button`). Apps only: the library is the system.                    | Drawn layers inside a system component's instance, over all drawn layers. Components in a "Patterns" section are the app's patterns, not the system.                                   |

**Why "rules met" and not violations.** No single output is right, so a score counts the rules an output must follow and tracks the rate (Peter's point in the eval ladder's notes). Raw counts are kept beside the rate, by rule and by file, so the dashboard can derive other rates later, such as violations per 100 lines.

**Why `main` reads 100%.** CI blocks anything red from reaching `main`, so its enforced-rule rate is always full. The measures that move on `main` are escape hatches and adoption. The rate is what tells a first draft from a finished build, and one eval rung from another.

Only the rules a tool checks are here. The advisory rules (`PROP-*`, most of `RX-*`, behavior in `A11Y-*`) need a judge, which is the next rung.

### The rules map

[`src/checks.js`](src/checks.js) maps each tool rule to the standard it enforces. Shared rules such as `no-restricted-syntax` name their standard in their message ("… (TS-07).") and are read from there. A rule no standard names counts toward its tool's baseline check. [`src/adoption.js`](src/adoption.js) lists the raw elements each component replaces. `span`, `strong`, `em` and `time` are left out because they also wrap text for structure, and a test fails if the list names a component `@dy/react` doesn't export.

## Where scores come from

| Source                             | When                      | Record                                                                                                                                                                                                                                                                                                    |
| :--------------------------------- | :------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/pr`                              | Every pull request        | Every workspace at the branch's head, plus the build behind it when `/implement` made the branch, or the spec reviews behind a `spec/*` branch. A workspace unchanged since the base's latest record, under the same rules and tools, keeps that record's score (`--reuse`) instead of being linted again |
| `/implement`'s gates               | Every gate run of a build | The component's score, kept in the build's cache. The first run is the agent's first draft, before any fix                                                                                                                                                                                                |
| `pnpm score --log`                 | By hand                   | Whatever was asked for                                                                                                                                                                                                                                                                                    |
| `pnpm score --design <file> --log` | After a Figma capture     | A Figma score (see [Design](#design))                                                                                                                                                                                                                                                                     |
| The eval ladder                    | Later                     | `--source eval --eval-file <run.json>`: a golden prompt's output at one rung of context                                                                                                                                                                                                                   |

`/pr` commits the record itself, before it verifies the branch, so the commit it verifies is the one it pushes. The commit touches only `packages/evals/log/`. A later `/pr` on the same branch keeps it, or replaces it if the branch has moved, so each merged PR adds exactly one record. The build's record holds every gate run (failed gates and the failing checks at each) and every review round, with the ledger rows it flagged and the standards they cite. Across builds, those become the common issues. It also holds what the build cost the approver: how many runs it took, when the first began, and each prompt and denial the hooks gave. A spec branch's record holds its `spec-reviewer` rounds instead, each with its verdict and its findings counted as blocking, question or minor, so the cost of a review round can be weighed against what it found.

## The log

`packages/evals/log/` holds one JSON file per record, named by time and branch, so parallel pull requests never conflict. Records are only added. Prettier leaves the folder alone, because the files are generated.

[`src/record.js`](src/record.js) is the contract (`schemaVersion` 1): `validateRecord` checks a record and `readRecords` reads the folder, oldest first, along with any invalid files. The docs dashboard imports it from `@dy/evals/log`.

| Field     | Holds                                                                                                                                                             |
| :-------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source`  | `kind` (`manual`, `pr` or `eval`), the branch, the commit and whether uncommitted changes were scored                                                             |
| `ruleset` | A hash of every lint config and of this package's rules map and design scoring, plus the tool versions. When it changes, the rules moved, not the work            |
| `targets` | One per workspace or Figma capture, told apart by `medium` (`code` or `design`), each with the three measures                                                     |
| `build`   | For a skill's build: its gate runs, review rounds and cost (runs, prompts, denials), or a spec's review rounds, otherwise `null`                                  |
| `eval`    | For an eval run: the prompt, the rung, the repeat, the model and the token usage, otherwise `null`                                                                |
| `usage`   | What each skill run behind the PR cost: its skill, session, start, seconds, turns, list cost and tokens by model. Absent from records made before it was measured |

Compare scores only within one ruleset hash. A config change can move a score as far as a code change can.

## Design

Figma can't be opened from Node or CI, so a design score runs inside Figma, through the Plugin API, in an agent session with figma-console or Figma MCP.

```sh
pnpm score --figma-collector --node 340:6542 --node 349:12505
```

That prints a function body. Run it with figma-console's `figma_execute` (or Figma MCP's `use_figma`) and save the result as JSON, then:

```sh
pnpm score --design home.json --design-name Home --log
```

The collector ([`src/design/collect.js`](src/design/collect.js)) only reads the document. It walks each frame, records the facts outside system instances and counts the layers inside them, and the summary ([`src/design/summarize.js`](src/design/summarize.js)) scores those facts in Figma too. So only a few kilobytes come back through the tool call, not the whole tree. Both functions are sent as source text, so neither may use anything outside itself. Their tests run the exact code string against a small fake document.

## Tests

`pnpm test` runs the unit tests and one end-to-end score of a small workspace, written to a temporary folder outside the repo so its deliberate violations never reach this package's lint.
