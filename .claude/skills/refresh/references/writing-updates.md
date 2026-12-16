# Writing an update

The shapes are in `article.types.ts`, beside the articles, and the decisions are D26–D35 of the article spec. `fluid-typography-with-css-clamp-is-my-new-favorite-thing.ts` has a small example.

## The update

Add one entry at the **start** of `updates`, dated today. Create the array if there isn't one, and never change an earlier entry.

- `summary`: one or two sentences, for the Callout and the feed. Say what changed and where it works now.
- `isSignificant`: `true` when any finding shown is `significant`.
- `changes`: one for each passage that needs a note. Give each a short kebab-case `id`, and add the ids to their findings as `changeIds`.

## Each change

- `title`: what changed, in a few words.
- `text`: what changed, when and what to do now. Every sentence comes from the finding's `change` or its sources. Add nothing, even what seems obvious, such as "no browser supports it yet". When nothing does the same today, say so. Write function and property names as `code` segments.
- `code`: what does the same job today, when the finding's sources support it. Don't invent a workaround.
- `sources`: pages the finding cites, with the page's own title as `label`. MDN's compat data has no page to link, so use the finding's other sources.
- Neutral, no first person, no opinion. Don't call the original wrong: it was right when it was written.
- American English (`GEN-03`), except inside a quotation or a name a third party owns.

## The notes

Add `{ changeId: '<id>', kind: 'note' }` to `body` **before** the passage it's about, inside its section: after the section's heading, never before it. A note above a heading ends the previous section, so the contents link skips it.

- One note for a passage. When two findings start at the same one, share a change. When a later update covers a passage that has a note, change that note's `changeId`.
- Put a detail's note where it first appears. Add another, with its own change, in each later section whose code no longer works, because readers arrive there from the contents.
- Give a finding about a renamed or removed API `terms`: what the old code contains, such as `["color-contrast("]`. The check then finds every section with that code, including code no claim lists, and asks for a note in each.
- A dead link needs no note.

## Replaced in place

Read the `summary` and every key point against the findings. Correct each one that's now wrong or misleading, and keep the rest as they are. A key point is plain text, under 90 characters. Change a dead or moved link's `href`, and leave its label.

Log each replacement as `replaced: { from, to }`, with both exact, on the change it belongs to. A change holds one, so a second needs its own change, with no note. The same link replaced twice is logged once.

When an update overtakes the article's main subject, add a line to `questions` suggesting a new article. Writing it is the author's decision.

## Before step 6

- Every note is inside its section, after the heading.
- Every section whose code no longer works has a note, and the finding has `terms` when an API was renamed or removed.
- Every sentence of a note, the update's `summary` and a corrected key point comes from a finding or its sources.
- When the update overtakes the article's main subject, `questions` suggests a new article.
