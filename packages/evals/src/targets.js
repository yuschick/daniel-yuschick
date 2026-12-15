/**
 * What a score covers: each workspace, linted with its own ESLint and
 * Stylelint configs, so a score sees exactly what `lint` sees. Adoption is
 * measured only in apps, which consume the system; the library is the system.
 *
 * @typedef {object} Target
 * @property {string} name
 * @property {string} workspace Relative to the repository root
 * @property {'app' | 'library'} role
 * @property {string} styles The folder its `lint` script runs Stylelint
 *   over, relative to the workspace: `.` for `**\/*.css`
 */

/**
 * `apps/docs` isn't scored: it's Storybook, which documents the system with
 * its own doc blocks rather than consuming it, so adoption doesn't apply.
 *
 * @type {Target[]}
 */
export const TARGETS = [
  { name: 'portfolio', workspace: 'apps/portfolio', role: 'app', styles: '.' },
  {
    name: 'react',
    workspace: 'packages/react',
    role: 'library',
    styles: 'src',
  },
];

/**
 * @param {string} name
 * @returns {Target}
 */
export function findTarget(name) {
  const target = TARGETS.find((candidate) => candidate.name === name);
  if (!target) {
    throw new Error(
      `Unknown target "${name}". Known: ${TARGETS.map((known) => known.name).join(', ')}.`,
    );
  }
  return target;
}

/**
 * The target a path belongs to, so `--path` can score part of a workspace,
 * such as one component's folder.
 *
 * @param {string} relativePath Relative to the repository root
 * @returns {Target}
 */
export function targetForPath(relativePath) {
  const normalized = relativePath.replace(/\/+$/, '');
  const target = TARGETS.find(
    (candidate) =>
      normalized === candidate.workspace ||
      normalized.startsWith(`${candidate.workspace}/`),
  );
  if (!target) {
    throw new Error(
      `${relativePath} isn't inside a scored workspace (${TARGETS.map((known) => known.workspace).join(', ')}).`,
    );
  }
  return target;
}
