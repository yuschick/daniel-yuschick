# What counts as a tidy finding

## Actions

| Action       | When                                                                                   | Saves                               |
| :----------- | :------------------------------------------------------------------------------------- | :---------------------------------- |
| **delete**   | Its work landed and nothing in it is still true and unrecorded elsewhere               | The whole record                    |
| **merge**    | Two or more records cover one topic, such as a component's spec, build and icon status | All but one record, plus repetition |
| **compress** | The decision stands, but the record also carries its history                           | The narrative                       |
| **repoint**  | It's right, but the index line or a `[[link]]` is stale or over budget                 | Index tokens, every session         |
| **keep**     | Still current, or nothing proves otherwise                                             | Nothing; list only if flagged       |

A record flagged by the audit but kept goes under Kept, with one line saying why, so the next tidy doesn't ask again.

## Evidence, by store

### Memory

- **Landed:** every PR it cites merged or closed, and its next step is done or recorded elsewhere. Before deleting, move anything still true into the memory that now owns the topic (a preference, a decision that isn't in a spec, an open follow-up).
- **Superseded:** a newer memory states the opposite, or the same thing more completely. The newer one wins; say which.
- **Recorded elsewhere:** the repo already says it, in a merged spec, `AGENTS.md`, a README or git history. Memory shouldn't repeat what the repo records.
- **Narrative:** PR-by-PR history, dates of finished steps and checklists of done items. Compress to the decision, its reason and the next step.
- **Index drift:** a line over 150 characters, a link to a missing file or a file the index doesn't link.

Never delete a `user` or `feedback` memory for age or size; only when a newer one replaces it. A `[[link]]` to a memory that doesn't exist yet is allowed and isn't a finding.

### Spec Decisions

- **Superseded:** a later decision in the same table reverses or replaces it. Merge them into one row that states the current decision, keep the lower ID, and repoint every cell citing the other.
- **Restated:** the row repeats what the API, Anatomy or a standard already says. Compress it to the choice and its reason.
- **Narrative:** how the decision was reached, earlier options, or review history. That belongs in the spec's PR, not the spec.

A decision may be merged or compressed, never dropped: every fact question it resolves must still be resolved, and every row citing it must still cite one. `check-spec --ready` proves both.

The Figma tokens table is generated from facts. If it dominates a spec's size, that's a follow-up for the spec template or `check-spec --print-rows`, not an edit.

### Caches

Stale is what the audit says, and only that: a merged or closed PR, a gone branch, a retired skill's folder or an old review. Group every stale cache into one finding, with the total size. A cache folder the audit calls unknown belongs to another tool; never touch it.

## What doesn't count

- Age with nothing else. An old record can still be the only place a decision lives.
- A record you'd write differently. Style isn't a finding.
- Reopening a decision. Tidy changes how a decision is recorded, never what was decided.
