---
name: tidy
description: Audit the records the flow leaves behind (Claude's memory, spec Decisions and the skills' caches) and propose evidence-backed deletions, merges and compressions. Applies what the approver picks; spec edits go on a tidy branch for /pr. Run only when the approver invokes /tidy.
disable-model-invocation: true
argument-hint: '[memory] [specs] [caches]'
allowed-tools: Bash(node .claude/skills/tidy/scripts/*) Bash(git status *) Bash(git log *) Bash(git diff *) Bash(git fetch *) Bash(git switch *) Bash(git add *) Bash(git commit *) Bash(gh pr view *) Bash(/opt/homebrew/bin/gh pr view *) Bash(gh pr list *) Bash(/opt/homebrew/bin/gh pr list *) Bash(pnpm format:check) Bash(pnpm exec prettier --write *) Edit(node_modules/.cache/skills/**)
---

# Tidy

Turns the records that pile up between sessions into a short list of findings, each backed by evidence that the record is landed, duplicated, superseded or longer than it needs to be. The approver picks which to act on. Caches and memory change in place; spec edits are committed on a `tidy/` branch for `/pr`. Run it whenever legacy starts to stack. It never pushes, and it never touches facts, generated files or `<paths.standards>/`.

Placeholders that name a field of [project.json](../project.json), such as `<paths.specs>` or `<defaultBranch>`, stand for its value.

## The rules behind every step

- **Evidence or nothing.** A finding cites what makes the record stale: a merged PR, a later memory or decision that replaces it, a duplicate, a file that no longer exists. Age alone is not evidence.
- **Keep the decision, drop the narrative.** What was decided, and why, outlives how it got decided. Step-by-step history, PR lists for landed work and finished to-dos go first.
- **Memory has no backup.** A memory you delete or rewrite is gone. Never change one the approver didn't pick, and show a rewrite before writing it.
- **Specs stay approved.** A spec change is a PR a person merges. Tidy only the Decisions table and the cells citing it, and keep `check-spec` passing. Never change facts, the Figma tokens table or `factsHash`.
- **Scripts decide caches.** Delete caches only with `prune-caches.js`, which deletes nothing it can't prove stale.

## Input

Optional store names, `memory`, `specs` and `caches`, limit the audit. With none, audit all three.

## 1. Measure

```sh
node .claude/skills/tidy/scripts/audit.js --memory <your memory directory>
```

It prints each store against its budgets, with PR and branch states. Leave out `--memory` when memory isn't being audited. If it reports PR states unknown, say so: nothing can be judged landed.

## 2. Read

- **Memory:** `MEMORY.md`, then every memory the audit flags (over budget, all landed, unindexed) and any that share a topic with one, such as several memories for one component.
- **Specs:** only the Decisions section of each spec over budget, and the rows that cite its decisions.
- **Caches:** nothing; the audit's table is the evidence.

## 3. Report

Judge each record with [references/findings.md](references/findings.md), then write the report from [references/report-template.md](references/report-template.md). Number the findings across stores, largest saving first.

## 4. Ask

Ask the approver which findings to act on, by number. Never act on one they didn't pick. Before writing any memory merge or compression, show its full new text and wait for a yes.

## 5. Apply

Apply in this order, and stop at the first failure.

1. **Caches:** `node .claude/skills/tidy/scripts/prune-caches.js <path>...` for the picked paths, or `--stale` if every stale cache was picked. Report any it refused, with its reason.
2. **Memory:** follow your harness's memory rules. Delete or rewrite the picked files, update their lines in `MEMORY.md` to one line of at most 150 characters each, and repoint any `[[link]]` to a merged memory at the one that replaced it. Rerun the audit with only `--memory` and confirm the index has no missing or unindexed files.
3. **Specs:**
   1. Stop if `git status --porcelain` isn't empty: the session's own work must be landed or parked first.
   2. `git fetch origin <defaultBranch>`, then `git switch -c tidy/<YYYY-MM-DD> origin/<defaultBranch>`.
   3. For each picked spec, make exactly the change its finding proposed, then run `node .claude/skills/tidy/scripts/check-edits.js`, the check `/pr` runs: only spec Markdown changed, and every changed spec passes `check-spec --ready` against its facts. On an error, undo that spec's change and report it; never loosen a row to pass.
   4. Run `pnpm exec prettier --write` on the changed specs, then `pnpm format:check`.
   5. Commit each spec separately, as `docs(specs): tidy <Component> decisions`, ending with the attribution lines your harness specifies.
   6. Write the PR body to `node_modules/.cache/skills/<branch>/body.md`, with `## What's Changed` (one line per spec), `## Decisions` (each decision removed or merged, and which one now carries it) and `## Audit` (the before and after sizes), then run `node .claude/skills/tidy/scripts/write-handoff.js --title "docs(specs): tidy decisions"`.

## Handoff

Print what was deleted, rewritten and committed, the bytes saved per store, and anything refused or left as a follow-up. Then `Next: /pr` for a tidy branch, or nothing.

## Limits

- Memory lives outside the repo, so its edits can't go in `allowed-tools`; each one asks for permission, which is one more confirmation.
- PR states come from one `gh pr list`. Without `gh`, caches are kept and no memory is judged landed.
- It audits only memory, specs and caches. `brain/`, `content/` and the standards change through their own work.
