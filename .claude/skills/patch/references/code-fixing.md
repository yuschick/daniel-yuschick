# Fixing a code-scanning alert

A code-scanning alert names a rule, a file and a line. Fix the cause, not the line CodeQL pointed at, and change nothing else.

1. **Read the rule.** `triage.js` prints its description and help. Read the code around the line, and who calls it (Grep).
2. **Write the test first**, beside the file's other tests in the same workspace (`*.test.js` or `*.test.ts`). It feeds the input the rule warns about, such as a backslash for incomplete escaping or a long run of one character for a slow regular expression, and checks the safe result. Run it with the workspace's test command (`pnpm --filter <workspace> test`) and see it fail.
3. **Fix it** the way the rule's help recommends: escape with a complete method, bound or rewrite a regular expression so it can't backtrack, and so on. Keep the function's name, signature and behavior for every input that was already safe.
4. **Run the test again** and see it pass, with the workspace's other tests.

## The limits

- Change only files in the alert's workspace, such as `packages/evals`. `check-patch.js` refuses anything else.
- Add no dependency. A fix that needs one goes to Blocked.
- Never suppress the rule, and never add a `codeql` or lint comment to silence it. GEN-01 applies.
- Follow the standards for the files you touch: `GEN-02` names, `TS-*` for TypeScript.
