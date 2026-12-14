# Writing an update

The shapes are in `article.types.ts`, beside the articles, and the decisions are D26–D35 of the article spec. `fluid-typography-with-css-clamp-is-my-new-favorite-thing.ts` has a small example.

## The update

Add one entry at the **start** of `updates`, dated today. Create the array if there isn't one, and never change an earlier entry.

- `summary`: one or two sentences, for the Callout and the feed. Say what changed and where it works now.
- `isSignificant`: `true` when any finding shown is `significant`.
- `changes`: one for each passage that needs a note. Give each a short kebab-case `id`, and add the ids to their findings as `changeIds`.

## Each change

- `title`: what changed, in a few words.
- `text`: what changed, when and what to do now. Keep to what the finding and its sources say. When nothing does the same today, say so. Write function and property names as `code` segments.
- `code`: what does the same job today, when the finding's sources support it. Don't invent a workaround.
- `sources`: pages the finding cites, with the page's own title as `label`. MDN's compat data has no page to link, so use the finding's other sources.
- Neutral, no first person, no opinion. Don't call the original wrong: it was right when it was written.

## The notes

Add `{ changeId: '<id>', kind: 'note' }` to `body` **before** the passage it's about.

- One note for a passage. When two findings start at the same one, share a change. When a later update covers a passage that has a note, change that note's `changeId`.
- Put a detail's note where it first appears. Add another, with its own change, in each later section whose code no longer works, because readers arrive there from the contents.
- A dead link needs no note.

## Replaced in place

Read the `summary` and every key point against the findings. Correct each one that's now wrong or misleading, and keep the rest as they are. A key point is plain text, under 90 characters. Change a dead or moved link's `href`, and leave its label.

Log each replacement as `replaced: { from, to }`, with both exact, on the change it belongs to. A change holds one, so a second needs its own change, with no note. The same link replaced twice is logged once.

When an update overtakes the article's main subject, add a line to `questions` suggesting a new article. Writing it is the author's decision.
