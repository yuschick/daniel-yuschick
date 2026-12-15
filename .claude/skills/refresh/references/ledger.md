# The ledger's files

## `claims.json`

```json
{
  "schemaVersion": 1,
  "slug": "<slug>",
  "claims": [
    {
      "id": "C1",
      "block": 9,
      "quote": "The article’s exact words",
      "kind": "support",
      "claim": "What they claim, in one sentence.",
      "compat": ["css.types.color.color-mix"]
    }
  ]
}
```

- `block` is an index from `read-article.js`, or `summary` or `keyPoints`.
- `kind` is `support`, `api`, `behavior`, `standard` or `link`.
- `compat` is optional, and lists keys from MDN's browser-compat-data.

## `findings.json`

```json
{
  "schemaVersion": 1,
  "slug": "<slug>",
  "asOf": "2026-12-14",
  "findings": [
    {
      "id": "F1",
      "claims": ["C1"],
      "change": "What changed, in neutral words.",
      "changedOn": "2026-04",
      "significance": "significant",
      "sources": [{ "url": "https://…", "quote": "The page’s exact words" }],
      "review": null,
      "changeIds": ["renamed"],
      "decision": null
    }
  ],
  "unchanged": [{ "claim": "C2", "reason": "Why it still holds." }],
  "questions": []
}
```

- `changedOn` is a year, month or day, as precise as the source, or `null`. When a source only dates the versions either side of a change, use `{ "after": "2023-03-01", "by": "2023-09-01" }`; `after` is optional.
- A source can also be MDN's compat data: `{ "compat": "css.types.color.color-mix", "support": { "edge": "111" } }`, or `"support": null` when the data has no such feature.
- An `unchanged` entry takes `sources` too.
- An `edited` decision keeps the wording it replaced in `before`.
- `significance` is `significant` for a changed API or support status, and `minor` otherwise.
- `questions` holds anything for the approver that isn't a finding, such as an original error.
- `terms` is optional: text that the article's outdated code contains, such as `color-contrast(`. `check-update.js` asks for a note in every section with code that contains it.
- `changeIds` names the article's changes that show the finding. Several findings can share a change, and a finding can have several. Once they're on the default branch, the finding counts as published.
- `decision` is the approver's, and wins over the review: `accepted`, `edited` or `rejected`, with their reason as `note`. A finding with none is shown when its review is `upheld`.
