import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

/**
 * A score is only comparable with another made under the same rules. The
 * ruleset hash changes whenever a shared lint config, a workspace's own
 * config, this package's map of rules to standards or its design scoring
 * changes, so the
 * timeline can mark where the rules moved, rather than the code.
 */

/** Relative to the repository root */
const RULE_SOURCES = [
  'packages/configs/eslint',
  'packages/configs/eslint-react',
  'packages/configs/stylelint',
  'packages/evals/src/adoption.js',
  'packages/evals/src/checks.js',
  'packages/evals/src/design',
];

const WORKSPACE_CONFIGS = /^(eslint|stylelint)\.config\.(js|mjs|cjs)$/;

/**
 * @param {string} absolutePath
 * @returns {Promise<string[]>} Every non-test JavaScript file, sorted
 */
async function listSources(absolutePath) {
  if (absolutePath.endsWith('.js')) {
    return [absolutePath];
  }
  const entries = await readdir(absolutePath, {
    recursive: true,
    withFileTypes: true,
  });
  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith('.js') &&
        !entry.name.endsWith('.test.js'),
    )
    .map((entry) => path.join(entry.parentPath, entry.name))
    .sort();
}

/**
 * @typedef {object} Ruleset
 * @property {string} hash 16 hex characters
 * @property {{ eslint: string, stylelint: string }} tools Installed versions
 */

/**
 * @param {{ root: string, workspaces: string[] }} options
 * @returns {Promise<Ruleset>}
 */
export async function describeRuleset({ root, workspaces }) {
  const workspaceConfigs = await Promise.all(
    workspaces.map(async (workspace) =>
      (await readdir(path.join(root, workspace)))
        .filter((name) => WORKSPACE_CONFIGS.test(name))
        .map((name) => path.join(root, workspace, name)),
    ),
  );
  const files = [
    ...(
      await Promise.all(
        RULE_SOURCES.map((source) => listSources(path.join(root, source))),
      )
    ).flat(),
    ...workspaceConfigs.flat().sort(),
  ];

  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(path.relative(root, file));
    hash.update(await readFile(file));
  }

  const require = createRequire(import.meta.url);
  /** @param {string} name */
  const versionOf = (name) =>
    /** @type {{ version: string }} */ (require(`${name}/package.json`))
      .version;

  return {
    hash: hash.digest('hex').slice(0, 16),
    tools: { eslint: versionOf('eslint'), stylelint: versionOf('stylelint') },
  };
}
