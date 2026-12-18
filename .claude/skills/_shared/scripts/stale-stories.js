import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';

import { APPROVAL_REF } from './project.js';
import { parseSpec, partFactsPath, specParts } from './spec.js';
import {
  componentHome,
  componentPaths,
  git,
  toComponentFolderKey,
} from './verification.js';

/*
 ** A component's stories test it against its spec's facts. When a re-spec
 ** changes the facts of a component that's already built, those stories can't
 ** pass until /implement rebuilds it, so /spec skips them from test runs on the
 ** spec branch, and /implement's component check fails until the build removes
 ** the skip. The docs page stays. A change only to description text skips
 ** nothing: the stories test styles and props, and the docs page reads the
 ** new prose from the facts without a rebuild.
 */

const SKIP = /['"]!test['"]/;
// The meta object, from `const meta` to its close at the start of a line: a
// CSF 4 `preview.meta({` … `});`, or a CSF 3 object literal, `{` … `};`.
const META = /^const meta\b[^\n]*=\s*(?:preview\.meta\()?\{\n[\s\S]*?^\}\)?;$/m;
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

/**
 * A facts file without its Figma description text: the component's own and
 * each component property's (a slot's), the prose the docs page renders. The
 * hash goes too, as it's computed from the whole payload, description
 * included. Every other field stays, so any other difference still counts.
 *
 * @param {unknown} facts The parsed facts file.
 * @returns {unknown}
 */
function withoutDescriptions(facts) {
  const copy = structuredClone(facts);
  if (!copy || typeof copy !== 'object') return copy;
  delete copy.hash;
  const { payload } = copy;
  if (!payload || typeof payload !== 'object') return copy;
  delete payload.description;
  for (const property of Object.values(payload.properties ?? {})) {
    if (property && typeof property === 'object') delete property.description;
  }
  return copy;
}

/**
 * How a facts file differs from its approved version. Only `'changed'` can
 * break the stories: they test styles and props against the facts, never the
 * description's prose, which only the docs page shows.
 *
 * @param {{ approved: string, current: string }} options Both files' text.
 * @returns {'unchanged' | 'description' | 'changed'}
 */
export function compareFacts({ approved, current }) {
  if (approved.trim() === current.trim()) return 'unchanged';
  let approvedFacts;
  let currentFacts;
  try {
    approvedFacts = JSON.parse(approved);
    currentFacts = JSON.parse(current);
  } catch {
    return 'changed';
  }
  return isDeepStrictEqual(
    withoutDescriptions(approvedFacts),
    withoutDescriptions(currentFacts),
  )
    ? 'description'
    : 'changed';
}

/**
 * The verdict over the root's facts and each part's: one real change skips
 * the stories, and description-only changes alone don't.
 *
 * @param {('unchanged' | 'description' | 'changed')[]} results
 * @returns {'unchanged' | 'description' | 'changed'}
 */
export function combineFactsResults(results) {
  if (results.includes('changed')) return 'changed';
  return results.includes('description') ? 'description' : 'unchanged';
}

/** The component's stories file, matched by folder name in any case, so `icon-button` finds `IconButton/`. */
function findStories(component) {
  const { root } = componentHome(component);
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

  const { spec, facts } = componentPaths(component);
  /** @returns {'unchanged' | 'description' | 'changed'} */
  const compare = (file) => {
    const approved = git(['show', `${APPROVAL_REF}:${file}`]);
    if (!approved.ok || !existsSync(resolve(file))) return 'unchanged';
    return compareFacts({
      approved: approved.output,
      current: readFileSync(resolve(file), 'utf8'),
    });
  };
  // A part with its own Figma component has its own facts beside the root's.
  const parts = specParts(parseSpec(readFileSync(resolve(spec), 'utf8')).meta);
  const result = combineFactsResults([
    compare(facts),
    ...parts.map(({ name }) => compare(partFactsPath(facts, name))),
  ]);
  if (result === 'unchanged') {
    console.log(
      `UNCHANGED: the facts match ${APPROVAL_REF}, or the spec is new. Nothing to skip.`,
    );
    return;
  }
  if (result === 'description') {
    console.log(
      `DESCRIPTION ONLY: the facts differ from ${APPROVAL_REF} only in description text. Nothing to skip.`,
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
