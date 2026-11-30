# Report template

Write the report in the conversation, in this shape. Leave out a store or section with nothing in it, except Findings, which says `None.` when empty.

```markdown
## Tidy: <date>

<One line per store audited: its size now, and after every finding below.>

### Findings

1. **<Action> <record(s)>.** `<memory | specs | caches>` · saves <size>
   - **Evidence:** <what proves it: PR states, the record that replaces it, the repo file that already says it>
   - **Proposal:** <exactly what changes: the files deleted, what a merge keeps and where it goes, the decisions merged and the cells repointed>

### Kept

- <A flagged record left as it is, and why.> One line each.

### Follow-ups

- <Anything tidy can't change itself, such as a spec template change, and the next step.>
```

A hypothetical finding, to show the shape:

> 1. **Merge `chip-spec-status.md` and `chip-build-status.md` into `chip-status.md`.** `memory` · saves 2.1 KB
>    - **Evidence:** both describe Chip; every PR they cite (#140, #142) merged. The spec and the code are on `main`.
>    - **Proposal:** keep the two open decisions (the Safari check, the forced-colors border) and the reason for each; drop the PR history. One index line: `- [Chip status](chip-status.md): built and merged; Safari check pending`.
