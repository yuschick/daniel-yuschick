# A /patch sweep

You orchestrate. Workers fix items in their own worktrees, in parallel. You run every gate yourself, one at a time, start the reviewers, and tell each worker when to go on. You never fix an item yourself.

## Start

1. With a clean tree: `git fetch origin main`, then `node .claude/skills/patch/scripts/sweep.js --start`. `NOTHING TO PATCH` ends the sweep. Otherwise it prints `BRANCH:` and one `ITEM:` line per item with its prompt file. Run `git switch -c <BRANCH> origin/main`.
2. Start `node .claude/skills/patch/scripts/verify-patch.js --baseline` in the background. It builds `main`'s site once, while the workers fix.
3. Start a worker for each of the first 3 items: a `general-purpose` agent with `isolation: "worktree"`, `model: "sonnet"`, the description `patch <item>`, and the contents of its prompt file as its entire prompt. Start the next item's worker whenever one replies `OPENED` or `BLOCKED`, so no more than 3 run at once.

## Each item

A worker replies `READY <item> <path>`. `<flag>` is `--package <name>` or `--alert <number>`, as in its prompt.

1. **Gates.** Queue `node .claude/skills/patch/scripts/verify-patch.js <flag> --dir <path>` and run it in the background when no other gate run is going. Never run two at once.
   - `VERIFY: FAIL`: send the worker the failing gate's output. After 3 failed runs, send `PARK: the gates failed 3 times` with the last failure.
   - `VERIFY: PASS` with `REVIEW: NOT NEEDED`: send `PHASE B`.
   - `REVIEW: REQUIRED`: go to 2.
2. **Review.** `node .claude/skills/patch/scripts/start-review.js <flag> --dir <path>`, then start a **new** `<reviewers.patch>` agent in the background with the contents of the file it printed as its entire prompt. When it stops, `node .claude/skills/patch/scripts/save-review.js <flag> --dir <path>`.
   - `REVIEW: PASS`: send `PHASE B`.
   - `REVIEW: FAIL`: send the worker the findings. Its next `READY` starts again at 1. After the 2nd failed round, send `PARK:` with the findings.
3. The worker replies `OPENED` or `BLOCKED`. Note it, and start the next worker.

Reviews can run while a gate run does, and while other workers fix.

## Finish

When every item has replied `OPENED` or `BLOCKED`:

1. `node .claude/skills/patch/scripts/sweep.js --finish`. It prints each item's outcome, removes the finished worktrees and ends with `SWEEP: DONE`. A hook writes the sweep's file.
2. `pnpm exec prettier --write <patch.runs>`, then commit it as `chore(evals): record the patch sweep of <date>`.
3. `node .claude/skills/patch/scripts/write-handoff.js --title "chore(evals): record the patch sweep of <date>"`, then `node .claude/skills/pr/scripts/prepare-pr.js --footer "<the PR attribution line>"`, and run each `RUN:` line exactly as printed.
4. Print the table from step 1, every question a blocked item asks, the sweep's PR, and the cost line from its body.
