import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { APPROVAL_REF, project } from './project.js';
import { componentPaths, git, toComponentFolderKey } from './verification.js';

/*
 ** A component's stories test it against its spec's facts. When a re-spec
 ** changes the facts of a component that's already built, those stories can't
 ** pass until /implement rebuilds it, so /spec skips them from test runs on the
 ** spec branch, and /implement's component check fails until the build removes
 ** the skip. The docs page stays.
 */

const SKIP = /['"]!test['"]/;
// The meta object, from `const meta` to its closing `};` at the start of a line.
const META = /^const meta\b[^\n]*=\s*\{\n[\s\S]*?^\};$/m;
const COMPONENT_LINE = /^(\s*)component: \w+,\n/m;

/**
 * Adds the `!test` tag to a stories file's meta, after its `component` line.
 *
 * @param {{ source: string, component: string }} options
 * @returns {{ source: string, error: string | null }}
 */
export function addTestSkip({ source, component }) {
  if (SKIP.test(source)) return { source, error: null };
  const meta = source.match(META);
  const line = meta?.[0].match(COMPONENT_LINE);
  if (!meta || !line) {
    return {
      source,
      error: 'No `component:` line in `const meta`, so the tag has no place.',
    };
  }
  if (/^\s*tags:/m.test(meta[0])) {
    return {
      source,
      error: "The meta already has tags. Add '!test' to them by hand.",
    };
  }
  const indent = line[1];
  const comment = [
    `// TODO: remove with the rebuild on implement/${component}. The re-spec`,
    `// changed the facts these stories test against, so they can't pass until`,
    `// /implement builds it. Skipped from test runs only; the docs page stays.`,
  ];
  const insert = [...comment, "tags: ['!test'],"]
    .map((text) => `${indent}${text}\n`)
    .join('');
  const at = (meta.index ?? 0) + (line.index ?? 0) + line[0].length;
  return {
    source: `${source.slice(0, at)}${insert}${source.slice(at)}`,
    error: null,
  };
}

/** The component's stories file, matched by folder name in any case, so `icon-button` finds `IconButton/`. */
function findStories(component) {
  const root = project.paths.components;
  const folder = readdirSync(resolve(root), { withFileTypes: true }).find(
    (entry) =>
      entry.isDirectory() &&
      toComponentFolderKey(entry.name) === toComponentFolderKey(component),
  );
  if (!folder) return null;
  const file = join(root, folder.name, `${folder.name}.stories.tsx`);
  return existsSync(resolve(file)) ? file : null;
}

export function main() {
  const { values } = parseArgs({
    options: { component: { type: 'string' } },
  });
  const { component } = values;
  if (!component) {
    throw new Error('Usage: skip-stale-stories.js --component <name>');
  }

  const { facts } = componentPaths(component);
  const approved = git(['show', `${APPROVAL_REF}:${facts}`]);
  const local = readFileSync(resolve(facts), 'utf8').trim();
  if (!approved.ok || approved.output === local) {
    console.log(
      `UNCHANGED: the facts match ${APPROVAL_REF}, or the spec is new. Nothing to skip.`,
    );
    return;
  }
  const stories = findStories(component);
  if (stories === null) {
    console.log('NOT BUILT: no stories file yet. Nothing to skip.');
    return;
  }
  const before = readFileSync(resolve(stories), 'utf8');
  const { source, error } = addTestSkip({ source: before, component });
  if (error) {
    console.error(`ERROR: ${stories}: ${error}`);
    process.exitCode = 1;
  } else if (source === before) {
    console.log(`ALREADY SKIPPED: ${stories}`);
  } else {
    writeFileSync(resolve(stories), source);
    console.log(`SKIPPED: ${stories}. Commit it with the spec.`);
  }
}
