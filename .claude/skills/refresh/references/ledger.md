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
      "compat": ["css.types.color.contrast-color"]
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
      "decision": null
    }
  ],
  "unchanged": [{ "claim": "C2", "reason": "Why it still holds." }],
  "questions": []
}
```

- `changedOn` is a year, month or day, as precise as the source, or `null`.
- `significance` is `significant` for a changed API or support status, and `minor` otherwise.
- `questions` holds anything for the approver that isn't a finding, such as an original error.
