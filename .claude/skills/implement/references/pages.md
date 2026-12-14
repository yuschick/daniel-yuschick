# Pages

`/implement <name>` builds a page of the app when `<pages.specs>/<name>.md` exists, and a component otherwise. The stages, the hooks, the gates, the review rounds and the handoff are the same. This page lists only what differs.

## The page spec

A page spec is written by hand, so preflight checks that it has what a build and its review need:

```yaml
---
page: About
route: /about
figmaNodes:
  desktop: 340:6542 # the 1440 frame
  mobile: 349:12505 # the 390 frame
---
```

- `## Decisions`, numbered `- **D1 · Title.** …`
- `## Patterns`, one `###` entry per pattern
- `## Done when`, a list
- Optional: `## Token gaps` (a numbered list), `## Content to confirm` (stand-ins, approved with the spec), `## Accepted differences` (see Visual parity) and `## Open questions`, which must say `None.` if it's there

Each of these, and the two widths, becomes a ledger row: `D1`…, `PT1`…, `TG1`…, `DW1`…, `V1` (1440) and `V2` (390), then the standards' `STD` rows.

## Scope

A page build changes the app's code folders, `<pages.app>/` + each of `<pages.open>`, without a prompt. It may amend any page spec, its own or one it builds on, without a prompt: the PR shows the diff and merging it approves it. It prompts the approver for any of the app's settings, `<pages.settings>`, because a setting can loosen a check. The shared rules prompt too. Everything else is denied, including the app's `package.json` (a dependency needs approval, AGENTS.md) and every package: a library change goes through its own `/spec` and `/implement`.

## The frames

The Figma frames are the page's visual reference, the one design source a page build reads. Values still come from the spec and the tokens. Save both frames during Read, so you build against them and they're ready for the review:

1. Call `create_session` with `<figma.fileKey>`, then `get_screenshot` on each `figmaNodes` node with `maxDimension` 8192. It returns a short-lived URL.
2. Run `node .claude/skills/implement/scripts/save-frame.js --page <name> --frame <desktop|mobile> --url "<url>"`. It saves the PNG into the build's cache and cuts it into tiles at the frame's width, `figma-<width>-<n>.png`. Read the tiles you need.

If a link has expired, call `get_screenshot` again.

## Tests first

A page has no stories or `Conformance` story. Write the Vitest tests for the logic the spec names (helpers, content and Markdown renderers, registries) from the spec, and confirm they fail against stubs, with `pnpm --filter <pages.package> test`.

## Cold review

After `GATES: PASS` and a commit:

1. `node .claude/skills/implement/scripts/capture-page.js --page <name>` starts the production build the gates made, with `next start`, and captures the spec's `route` at 1440 and 390 with reduced motion, in the theme the frames are drawn in (`<pages.colorScheme>`), as tiles of the same size as the frame's, `page-<width>-<n>.png`. It refuses code the gates haven't passed.
2. `node .claude/skills/implement/scripts/implement-ledger.js --component <name>` writes the page's bundle, ledger and prompt. It names every tile itself, so pass no `--screenshot`, and it refuses a capture older than the code. The prompt carries the round.
3. Start a **new** `<reviewers.pattern>` subagent with the printed prompt, exactly as for a component.

## Visual parity

A visible difference from a frame is a `QUESTION` on its `V` row in rounds 1 and 2, and a `FAIL` in round 3. So for a `V` row question, show the approver the tiles side by side, with your recommendation, and let them choose:

- **Fix it.** Change the code to match the frame, then return to the gates.
- **Accept it.** Record it in the spec under `## Accepted differences`, one item per difference, citing the approver and the date. The edit changes the contract, so the PR names it under `Spec amendments`, and merging the PR approves it. The next reviewer reads it and won't raise it again.

Either way the round is used, as every flagged round is. A difference still there in round 3 fails it, and three failed rounds stop the build with no PR.

## Hand off

Title the PR `feat(<pages.package>): build <Page>`, unless the repo's history says otherwise. The handoff adds the diff of every page spec the build amended. The manual checks are screen reader output for the page's landmarks, headings, lists and links, which an agent can't confirm.
