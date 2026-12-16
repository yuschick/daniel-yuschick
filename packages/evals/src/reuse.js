/**
 * Which workspaces an earlier record already scored exactly as a new run
 * would: same rules, same tool versions, and no change to the workspace since
 * the commit it scored. Rescoring those would only repeat a full ESLint and
 * Stylelint pass over code nobody touched.
 *
 * @param {{
 *   previous: { source?: { commit?: string }, ruleset?: { hash?: string, tools?: unknown }, targets?: { name: string, medium?: string, workspace?: string }[] } | null,
 *   ruleset: { hash: string, tools: unknown },
 *   isUnchanged: (commit: string, workspace: string) => boolean,
 * }} options
 * @returns {{ name: string, medium?: string, workspace?: string }[]} The earlier record's targets to copy as they are
 */
export function findReusable({ previous, ruleset, isUnchanged }) {
  const commit = previous?.source?.commit;
  if (
    !commit ||
    previous.ruleset?.hash !== ruleset.hash ||
    JSON.stringify(previous.ruleset?.tools) !== JSON.stringify(ruleset.tools)
  ) {
    return [];
  }
  return (previous.targets ?? []).filter(
    (target) =>
      target.medium === 'code' &&
      typeof target.workspace === 'string' &&
      isUnchanged(commit, target.workspace),
  );
}
