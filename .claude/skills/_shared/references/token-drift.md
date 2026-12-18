# Token drift check

Figma's variables are the source of truth, and `/sync-tokens` copies them into `<paths.tokensPackage>`. Nothing tells the repo when Figma changes: the file has no webhooks, and Figma's Variables REST API needs an Enterprise plan. So a skill that depends on current tokens asks Figma itself, through the same listing `/sync-tokens` plans from.

1. Call `create_session` with `<figma.fileKey>`, if this run hasn't yet, and load the `figma-use` skill before the first `use_figma` call.
2. Run [export-variables.js](../../sync-tokens/scripts/export-variables.js) through `use_figma`, with `__COLLECTION_ID__` set to `LIST` and both `__OFFSET__` and `__LIMIT__` set to `0`. It only reads.
3. Pass the result, unchanged and complete (`{ "hash": …, "payload": … }`), on stdin, so nothing is written to disk:

   ```sh
   node <paths.tokensPackage>/scripts/sync-plan.js --check --collections - <<'EOF'
   <the result>
   EOF
   ```

It compares each collection's fingerprint with `<paths.tokensPackage>/figma-sync.json`, and prints one of:

- **`IN SYNC`**: continue.
- **`DRIFT`**, with each synced collection that changed or was removed: ask the approver whether to run `/sync-tokens` first, or continue on the tokens in the repo, naming the collections. Record nothing; the next run checks again.

Either may add a `Never synced, so not checked` line. That isn't drift: `/sync-tokens` lets the approver skip a collection that never ships, such as a talk's demo variables.

If the listing's hash fails, run step 2 again. If Figma can't be reached, say so and ask the approver whether to continue without the check.
