---
name: implement
description: Build a component or a page of the app from its approved spec, prove it with deterministic gates and a cold review (with screenshots against the Figma frames for a page), and hand a draft pull request to /pr, or rehearse all of it with --staging. It never edits a spec, approves a PR or merges one. Run when the approver invokes /implement, or tells an agent to, alone or as one of a concurrent batch.
argument-hint: '<component | page> [--step] [--staging] [--full] [--batch]'
allowed-tools: Bash(node .claude/skills/implement/scripts/*) Bash(pnpm --filter @dy/tokens build) Bash(pnpm --filter @dy/react test*) Bash(pnpm --filter @dy/storybook test*) Bash(pnpm --filter portfolio test*) Bash(pnpm exec prettier --write packages/react/src/components/*) Bash(pnpm exec prettier --write packages/react/src/internal/components/*) Bash(git status *) Bash(git switch *) Bash(git add *) Bash(git commit *) Bash(git diff *) mcp__claude_ai_Figma__create_session mcp__claude_ai_Figma__get_screenshot Bash(node packages/tokens/scripts/sync-plan.js --check *) mcp__claude_ai_Figma__get_figma_skill
hooks:
  PreToolUse:
    - matcher: 'Edit|Write|NotebookEdit|Bash|Agent|Task|SendMessage'
      hooks:
        - type: command
          command: 'node "${CLAUDE_PROJECT_DIR}/.claude/skills/implement/scripts/run-hooks.js" pre'
          onFailure: block
          timeout: 30
  PostToolUse:
    - matcher: 'Edit|Write|NotebookEdit'
      hooks:
        - type: command
          command: 'node "${CLAUDE_PROJECT_DIR}/.claude/skills/implement/scripts/run-hooks.js" post'
          timeout: 120
  Stop:
    - hooks:
        - type: command
          command: 'node "${CLAUDE_PROJECT_DIR}/.claude/skills/implement/scripts/run-hooks.js" stop'
          timeout: 30
---

# Implement

Turns an approved spec into a component, or a page of the app, and ends at a reviewed branch that `/pr` opens as a draft pull request. **The author never decides its own work is finished:** scripts prove what can be proved, a cold agent judges the rest, and a person reviews last.

Placeholders that name a field of [project.json](../project.json), such as `<paths.specs>` or `<defaultBranch>`, stand for its value.

## The rules behind every step

- **The spec is the contract.** Build what it says, nothing more. If it's ambiguous or silent, settle it as [../_shared/references/questions.md](../_shared/references/questions.md) says, from the standards and the built components' precedent, and amend the spec's Markdown with an edit tool, citing the source. Stop and ask the approver, with a recommendation, only about function, accessibility, usability or public API that no source settles, or when the spec is wrong. Never guess. An amendment runs without a prompt, whether it's editorial or changes the contract: the PR shows its diff, names any contract change first, and merging it approves both. So amend only what a source or the approver settled, and say which in the amendment. Never edit its facts; a Figma change goes through `/spec`.
- **Facts win over memory.** Take every value from the spec and `*.facts.json`, and never read the design. Keeping them current with Figma is `/spec`'s job, and tests run against the build's output. A page has no facts: its Figma frames are its visual reference, saved as [references/pages.md](references/pages.md) says, but its values still come from the spec and the tokens.
- **The author can't dismiss a finding.** Only the approver can, and the PR records it.
- **Never loosen a check to pass.** That includes gates, stories and the reviewer's instructions. If a check is itself wrong, stop and show the approver.
- **Hooks guard every tool,** in a subagent that runs a build too. Every in-scope command and edit runs without a prompt, so work through the stages without stopping between them. Only the component folder, its barrels and the spec's Markdown are open (for a page, the app's code folders and the page specs), shared rules and a page's app settings need the approver, and everything else is denied. [references/hooks.md](references/hooks.md) says exactly what they allow and check. Never try to get around a denial: stop and ask the approver. To stop for them at any point, run `node .claude/skills/implement/scripts/implement-hooks.js pause --reason "<why>"`.

## Budget: 30 minutes a component

A build is sized to finish in 30 minutes or less, so every stage stays small:

- **The gates are the fast loop** (step 5): this component's own checks, lint, types, format, tests and stories, in a minute or two. If they pass, CI runs the rest on the PR. Never run repo-wide lint or types, the dependents' stories, a build or any other suite locally.
- **Fix in batches.** Collect every failure or flag, fix them all, then rerun the gates once. Don't rerun after each edit; the post-edit hook already lints each file.
- **One review is the goal.** Spend the time before it: when the gates pass, reread the spec's Behavior and States rows against the stories once, then ask for the review. Every flag in a round gets fixed in one pass before the next.
- **No Storybook build.** The screenshot in step 6 comes from Storybook's dev server, which compiles only the one story and takes seconds. Never run `storybook build`.
- **A comment or a Prettier change costs nothing.** File hashes ignore comments and layout, so the gates and the review stay valid after one, and a rerun checks only the approval and scope. Don't rerun the gates, or ask for another review, after one.
- **Past 30 minutes, or stuck on the same problem twice, stop** and `pause` with what's left. A parked build resumes with `/implement <component>`; an hour on one token is a sign the spec or a check is wrong, not the code.

## Batches and agents

An agent may run `/implement` when the approver tells it to, and the approver can ask for several components at once. Each build is independent, so they run concurrently:

1. The orchestrating session runs the [token drift check](../_shared/references/token-drift.md) once for the whole batch, as step 1.2 says. Then it starts **one subagent per component, with worktree isolation** (so each is on its own `implement/<component>` checkout, as [references/hooks.md](references/hooks.md) requires), each told only `Run /implement <component> --batch`, plus `--staging` or `--step` when asked. Run **at most 3 at once**: each runs a test browser, and more overloads the laptop.
2. A fresh worktree has no `node_modules`: the subagent runs `pnpm install --frozen-lockfile --prefer-offline` first (the store makes it quick), then continues at step 1. No other command installs anything.
3. Builds share nothing but the barrels (`index.ts`), so two PRs may conflict there. The conflict is a one-line export each, resolved when the second merges; it isn't a reason to serialize.
4. A subagent that needs the approver runs `implement-hooks.js pause`, and the orchestrator relays it. Each subagent ends at `Next: /pr` with its branch, or runs `/pr` on it when the approver asked for the PRs too; the orchestrator lists the branches or PRs, and **never approves or merges**.

## Input

`$0` is the lowercase name of the spec: a component's, or a page's when `<pages.specs>/$0.md` exists. Ask if it's missing. **For a page, also follow [references/pages.md](references/pages.md)**, which says what differs at each stage; where this page says component, read page. The rest of `$ARGUMENTS` can hold three flags:

- **`--batch`** means an orchestrator started this run (Batches and agents) and already ran the token drift check, so step 1.2 skips it.
- **`--step`** pauses after every numbered stage: run `implement-hooks.js pause --reason "<stage> done"`, summarize what the stage produced, and wait for the approver. Use it whenever they're tuning this skill.
- **`--staging`** is a rehearsal on a real component, on top of the unmerged skill. Every check runs as usual, but nothing is committed, pushed or opened as a PR, and the hooks deny all three. The work stays uncommitted for the approver to inspect, and step 8 reports instead.

## 1. Preflight

Stop and report on any failure. **Nothing can be written to the component until this passes.** If `node_modules/.cache/implement/<component>/run.json` exists and you're on `implement/<component>`, this build is resuming, so skip to wherever the work stands; the gates recheck the approval either way.

1. Get on `implement/<component>`. If it doesn't exist, create it: from an up-to-date `<defaultBranch>`, or from the current branch for `--staging`. If it exists but belongs to earlier work, stop and ask the approver.
2. Run the [token drift check](../_shared/references/token-drift.md), unless this is `--batch`: the orchestrator already ran it. On `DRIFT`, ask the approver about running `/sync-tokens` first: the build takes every value from the tokens in the repo.
3. Run `<commands.buildTokens>` and `<commands.buildIcons>` (the type check needs both), then `node .claude/skills/implement/scripts/preflight.js --component <component> [--staging] [--step]`. It confirms the spec and facts are on `origin/<defaultBranch>` and match it, which is what makes them approved, and that the spec has no open questions. Nothing writes approval into the spec.

## 2. Read

Read the spec in full, and for a page, the page specs it builds on, then save and look at its Figma frames ([references/pages.md](references/pages.md)). The standards load on their own when you touch matching files, so read only a cited rule that hasn't loaded. Use existing helpers before writing new ones: `mergeProps`, `cx`, `useMergeRefs`, `useResolvedId`, `createArgType`, `createAdditionalTableGroups` and the Shared Type Registry. If reading raises a question the spec doesn't answer, settle it now, before writing code, as the first rule says. Ask the approver only what the policy leaves for them, all at once.

## 3. Tests first

A page has no stories: write its Vitest tests as [references/pages.md](references/pages.md) says, then go to step 4.

1. Write only what compiles: the types, a stub component that renders the bare element with no styles or logic, and the exports.
2. Write `<Name>.stories.tsx` and the test for the component's logic, `use<Name>.test.ts` or `get<Name>Props.test.ts` as the spec names it (RX-09), from the spec, not from an implementation you have in mind. Stories cover every state and every Behavior row they can. Export `Default` first, as the single component in its bare minimum use and default state. Test keyboard support with `userEvent` (A11Y-14): reaching the component, each key its pattern names, and any state where it stays focusable while inoperable.
3. Add the `Conformance` story and the props table, following [references/stories.md](references/stories.md), which also says what stories must not re-check.
4. Run only this component's tests, with `pnpm --filter <packages.components> test <Name>` and `pnpm --filter <packages.storybook> test <Name>`, and **confirm they fail for the right reasons**. A test that passes against a stub proves nothing, so fix it before moving on.

## 4. Implement

Write the real component until its tests pass, following the spec row by row. If `/spec` tagged the stories `!test` for this rebuild, remove the tag and its TODO: the component check fails while it's there. Keep literal types with `satisfies`, not casts (TS-09), and default to CSS shorthands (CSS-14). Change only the component folder, the barrels, and registry files when a Decision calls for it.

## 5. Gates

Run `node .claude/skills/implement/scripts/run-gates.js --component <component>`. It rechecks the approval, runs the component checks, lints the component's folder (ESLint and Stylelint), type-checks the component package (`tsc`, seconds), runs only this component's tests and stories, then checks formatting of its folder and spec, and pins the results to a hash of the code. A page runs the app's lint, types and tests instead. Nothing else runs here: **if these pass, CI gates the rest** (repo-wide lint and types, the build, every suite, the dependents' stories and the skills' own tests with the seeded defects that prove the checks can fail) on every PR, so never run them locally, and never rerun a suite to chase a timeout. `--full` adds the repo-wide lint and types, the dependents' stories and a full format check; use it only when the approver asks. When only Markdown changed since the last pass, such as a spec amendment, it reruns just the approval, the component checks and formatting, and keeps the rest (printed as `KEPT:`). It also scores the component folder with `<commands.score>` into the build's cache (printed as `SCORE:`), so the conformance log can tell the first draft from the finished build. The score never fails a gate. The component checks compare code and spec both ways (exact props, values and tokens) and reject inline styles, raw colors, suppressions without a rule, a reason and a TODO or tracking issue, and any tracked change outside the build's scope.

Fix every failure and rerun. **Never invent a tracking issue or a TODO to pass a check:** if a suppression seems unavoidable, stop and ask the approver. These attempts don't use a review round, but after **3 failed attempts at the same problem**, stop and show the approver.

## 6. Cold review

Only on `GATES: PASS`. Commit first, so each round is recoverable, unless this is `--staging`. A page captures itself instead of a story and is reviewed by `<reviewers.pattern>` ([references/pages.md](references/pages.md)); steps 2 and 3 are the same.

1. `node .claude/skills/implement/scripts/capture-story.js --story components-<folder>--conformance --output node_modules/.cache/implement/<component>/story.png`, then `node .claude/skills/implement/scripts/implement-ledger.js --component <component> --screenshot node_modules/.cache/implement/<component>/story.png`. It starts Storybook's dev server on a free port, which compiles only that story (seconds, and safe in a batch), and stops it. `<folder>` is the component's folder name lowercased, because Storybook derives the id from the story's title: `icon-button` builds into `IconButton/`, so its id is `components-iconbutton--conformance`. An internal component's starts with `internal-components-` instead.
2. Start a **new** `<reviewers.component>` subagent with the contents of the `reviewer-prompt.txt` the ledger printed as its entire prompt. The hook refuses any other wording, a model override, code that hasn't passed the gates, and a reviewer past the limits, so don't describe the work, your reasoning or earlier rounds.
3. A hook saves the report and records its verdict when the reviewer stops, so you never handle it, and changing the code can't undo a failed round. Read the result with `node .claude/skills/implement/scripts/check-review.js --component <component>`:
   - **`MISSING`**: the hook saved no report. Stop and tell the approver. Never write one yourself.
   - **`INVALID`**: the report skipped rows, or its evidence didn't hold up. Start another new reviewer; this doesn't use a round, but 2 invalid reports stop the build. If `RETRY` is printed, only the citation format failed: that report doesn't count toward the 2, once per run, and the script adds its errors to `reviewer-prompt.txt`, so start a new reviewer with that file's contents again.
   - **`PASS`**: go to step 8. **`FAIL`**: go to step 7.

## 7. Route every flag

There are **3 review rounds at most, and never a fourth**: the script counts them and the hook enforces the limit.

| Flag                              | What to do                                                                                                                       |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `FAIL`, the code is wrong         | Fix every `FAIL` in the report in one pass, then return to step 5. The gates rerun, then a new reviewer checks the whole ledger. |
| `QUESTION`, or the spec is wrong  | Settle it from a source if one does, amending the spec citing it. Otherwise ask the approver.                                    |
| `QUESTION` on a page's `V` row    | Show the approver the tiles and your recommendation: fix it, or accept it ([references/pages.md](references/pages.md)).          |
| You believe the reviewer is wrong | Stop and ask the approver. Only they can dismiss a finding, and it's recorded in the PR.                                         |
| `REPEAT` printed for a row        | Stop and show the approver. The same row failing after a fix won't be solved by another round.                                   |
| `STOP` printed                    | Stop and show the approver every open flag, with your recommendation. **There is no PR.**                                        |

Fix what a flag names, and don't regenerate the component: a rewrite throws away verified work. Whenever you stop, record why with `implement-hooks.js pause`. Each `/implement` the approver runs gives the build a fresh 3 rounds: a hook on their prompt resets them, keeping the used ones in `rounds.json`'s history, so a stopped build resumes with `/implement <component>`. To give rounds mid-run, only when they ask, run `check-review.js --component <component> --reset` on its own, with no pipe or redirect, so the hook can prompt them. Never run it on your own judgment.

## 8. Hand off

**With `--staging` there's no handoff:** report as [references/handoff.md](references/handoff.md) says, and stop.

Otherwise, rerun `check-review.js`, which must still print `RESULT: PASS`. Write the PR body that [references/handoff.md](references/handoff.md) describes, then run `node .claude/skills/implement/scripts/write-handoff.js --title "<type>(<scope>): add <Name>"`, using the Conventional Commits type and scope this repo's history uses for components. `/pr` checks again that the gates and the latest review passed this exact code, and opens the PR as a draft. For a page, use the title [references/pages.md](references/pages.md) gives. Report the branch and `Next: /pr`, and stop, unless the approver asked for the PR too: then run `/pr`. Marking the PR ready and merging are human decisions.

[references/limits.md](references/limits.md) lists what this skill can't prove.
