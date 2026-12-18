---
name: pr
description: Verify the current branch the way the skill that handed it off requires, then push it and open its pull request, or update the one already open, from the handoff and the repo's template. The only skill that pushes; it never approves or merges. Run when the approver invokes /pr, or tells an agent to, alone or after the skill that made the branch, such as /spec or /implement.
argument-hint: ''
allowed-tools: Bash(node .claude/skills/pr/scripts/*) Bash(git status *) Bash(git log *) Bash(git branch --show-current) Bash(git push -u origin *) Bash(gh pr create *) Bash(/opt/homebrew/bin/gh pr create *) Bash(gh pr edit * --body-file node_modules/.cache/skills/*) Bash(/opt/homebrew/bin/gh pr edit * --body-file node_modules/.cache/skills/*) Edit(node_modules/.cache/skills/**)
hooks:
  PreToolUse:
    - matcher: 'Bash'
      hooks:
        - type: command
          command: 'node "${CLAUDE_PROJECT_DIR}/.claude/skills/pr/scripts/pr-hooks.js"'
          onFailure: block
          timeout: 30
---

# PR

Turns a verified branch into an open pull request. It is the only step that leaves the machine, so it checks the branch itself rather than trusting the handoff: **a skill describes its work; `/pr` decides whether it's ready.**

Placeholders that name a field of [project.json](../project.json), such as `<paths.specs>` or `<defaultBranch>`, stand for its value.

## The rules behind every step

- **Verify, then push, in that order, on the same commit.** A hook allows only the two commands the prepare script printed, for the exact commit it verified.
- **Never edit the work here.** If verification fails, report it; fixing belongs to the skill that made the branch. The one change `/pr` makes is its script's: a commit holding the branch's conformance record, under `<paths.evalsLog>`, made before verifying, so what's verified is what's pushed.
- **CI runs the heavy gates.** `<commands.verify>` is lint, types and formatting only. Build and test, the Storybook browser tests above all, overload a laptop and fail on timeouts there, and CI runs them on every PR anyway, with the skills' tests and the spec check. So a PR is ready to merge only when CI is green.
- **Approving and merging are human decisions.** `settings.json` denies them to every agent.

## Agents

An agent may run `/pr` when the approver tells it to: on its own, or chained after the skill that made the branch in the same instruction, such as "`/spec <url>`, then `/pr`". In an `/implement` batch, each subagent runs it on its own branch, in its own worktree. The chained skill still ends at its handoff first, so `/pr` verifies it the same way; an agent never runs `/pr` unasked, and never approves, marks ready or merges the PR.

## Input

None. Run it on the branch to open, from the repo root, with nothing uncommitted.

## 1. Prepare

```sh
node .claude/skills/pr/scripts/prepare-pr.js --footer "<the PR attribution line your harness specifies>"
```

It reads `node_modules/.cache/skills/<branch>/handoff.json` and checks it was written for this branch's work: its newest commit below any conformance record an earlier run committed. Then it logs the branch's conformance (below), and verifies the branch by the handing-off skill's own standard, not by anything the handoff says:

| Skill          | `/pr` checks                                                                                                                             |
| :------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `/spec`        | The spec and facts are ready to approve, and formatting                                                                                  |
| `/implement`   | The gates and the latest cold review passed this exact code                                                                              |
| `/sync-tokens` | `<commands.buildTokens>`                                                                                                                 |
| `/sync-icons`  | `<commands.buildIcons>`                                                                                                                  |
| `/retro`       | `<commands.verify>`                                                                                                                      |
| `/tidy`        | Only spec Markdown changed, each changed spec is ready, and formatting                                                                   |
| `/patch`       | `check-patch.js --pr`: the gates and any review it needed passed on this exact fix, and no installed version is in an open alert's range |
| `/refresh`     | `check-update.js`: the author's text is unchanged and the update matches its findings, then `<commands.verify>`                          |
| No handoff     | `<commands.verify>`, on a title and body drafted from the commits                                                                        |

It prints one log line before the checks:

- **`LOGGED: <file>`**: it scored every workspace with `<commands.score>` and committed the record. A workspace the branch didn't change, under the same rules, keeps the base's latest score rather than being linted again (`--reuse`, printed as `REUSED:`). The record replaces any record an earlier run added to this branch, so a merged PR adds exactly one. On an `implement/*` branch the record also holds the build: every gate run with the component's score (the first run is the first draft), every review round with the rows it flagged, and what the run cost: its runs and start time, and each prompt and denial its hooks gave. On a `spec/*` branch it holds every `spec-reviewer` round since the spec was last approved, with its verdict and its findings by label, recorded by a `SubagentStop` hook whichever skill started the review.
- **`LOGGED: kept the record in <commit>`**: the branch hasn't moved since a record was committed.
- **`WARN:`**: scoring failed, so the PR has no record. Measuring never blocks a PR: carry on, and mention the warning when you report the URL.

Then:

- **`READY`**: go to step 2.
- **`ERROR`**: report each error and stop. A moved branch means the skill's last step must run again.
- **`NO HANDOFF`**: no skill handed this branch off. Draft a title and body from the commits it lists and the session's context, write the body to `node_modules/.cache/skills/<branch>/body.md` as `## ` sections, and rerun with `--title "<title>"`, adding `--base <branch>` or `--draft` if the approver asked for either. Don't stop to confirm them: the approver edits the PR itself.

## 2. Push and open

Run each `RUN:` line exactly as printed, one at a time: the push, then the PR. The guard denies any other push or new PR, and any change to those commands, such as a `cd` in front or a pipe after.

When the branch already has an open PR, the script prints two more kinds of line:

- **`UPDATES: <url>`**: the push updates that PR, so no new one is opened. A `gh pr edit` line follows only if its title or body needs to change.
- **`KEPT:`**: someone edited the title or body on GitHub, so `/pr` leaves it alone. Say so when you report the URL, with what the new version would have changed, and let the approver decide.

Report the PR URL and stop. Next: a human review and merge.

## Limits

- On an `implement/*` branch in a session where `/implement` ran, its hooks also judge these commands. They expect `prepare-pr.js`, so it runs without a prompt.
- The guard judges shell commands that push or open a PR, and lets one that only mentions them run, such as a search or a note. It can't see a push made outside this session or inside a script file, and it doesn't judge `gh pr edit`.
- A record commit touches only `<paths.evalsLog>`, so the gates, the scope check and `/tidy`'s spec-only check leave it out. Squash-merging keeps one record per PR.
- The rendered body is the handoff's prose. `/pr` proves the branch is ready, not that its description is accurate; the human review does that.
