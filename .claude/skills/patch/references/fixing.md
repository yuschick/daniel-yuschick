# Fixing a vulnerable dependency

Try each way in order, and stop at the first that makes `check-patch.js` pass. Each one changes less than the next.

1. **Update in place.** `pnpm update -r <name>` moves every copy to the newest version its parents' ranges allow. When a parent pins an exact version, or an older copy stays, this isn't enough.
2. **Update the parent.** When `triage.js` shows a direct dependency of a workspace (a line ending in `(dependencies)` or `(devDependencies)`) holds the old version, `pnpm update -r <parent>` inside its current range. Never change a manifest's range to reach a new major of a parent: that's the approver's decision.
3. **Override, inside the major.** Add the lowest patched version to `overrides` in `pnpm-workspace.yaml`, scoped to the vulnerable range so other majors are untouched, then `pnpm install`:

   ```yaml
   overrides:
     'picomatch@>=2 <2.3.2': 2.3.2
   ```

   Add a YAML comment above it naming the alert numbers, so the override can be removed once the parents catch up.

4. **Override across a major:** stop and ask. A parent written for one major may break on the next, and the tests may not reach the code path. Go to Blocked with a question that names the parent, the major and what the changelog says changed.

After each try, run `check-patch.js`. When a try fails, `git restore` the files it changed before the next one, so the final diff holds one fix.

## What a review is for

A dependency fix gets a cold review when it changes a manifest or `pnpm-workspace.yaml`, crosses a major, changes another package in the lockfile, or changes the built site. An in-place update inside a major that leaves the site byte for byte the same rests on the gates, that proof and CI.
