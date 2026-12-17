import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';

import { fingerprintContent } from './fingerprint.js';
import { project } from './project.js';
import { isInternalSpec, parseSpec } from './spec.js';

/** Everything that decides what a component does or how it's judged, so a review stays pinned to it. */
const REVIEWED_PATHS = [
  '.claude/agents',
  '.claude/skills/_shared',
  '.claude/skills/implement',
  '.claude/skills/project.json',
  '.claude/skills/review',
  ...project.paths.reviewed,
];
const lower = (path) => path.toLowerCase();
const SPECS = lower(project.paths.specs);
const SHARED_RULES = [project.paths.standards, project.paths.typeRegistry].map(
  (path) => `${lower(path)}/`,
);

/**
 * A spec is named in kebab case and its component folder in PascalCase (FS-03),
 * so `icon-button` lives in `IconButton/`. Both reduce to the same key.
 *
 * @param {string} name A spec name such as `icon-button`, or a folder name such as `IconButton`
 * @returns {string} The name lowercased, without hyphens: `iconbutton`
 */
export const toComponentFolderKey = (name) =>
  name.toLowerCase().replaceAll('-', '');

const APP = lower(project.pages.app);
const PAGE_SPECS = lower(project.pages.specs);
const PAGE_OPEN = project.pages.open.map(
  (folder) => `${APP}/${lower(folder)}/`,
);
const PAGE_SETTINGS = project.pages.settings.map(
  (file) => `${APP}/${lower(file)}`,
);

/**
 * What a build makes: a component in the library, or a page of the app. A
 * page has its own spec in `<pages.specs>`, so a name with one is a page.
 *
 * @param {string} name A spec name, such as `button` or `home-sections`
 * @returns {'component' | 'page'}
 */
export const buildKind = (name) =>
  existsSync(resolve(project.pages.specs, `${name}.md`)) ? 'page' : 'component';

/**
 * Where a component's code lives and which barrels export it, from its spec's
 * front matter. A component with no spec yet is public. Every script asks here,
 * so none can disagree about an internal one.
 *
 * @param {string} component Lowercase spec name, as in the spec's file name
 * @returns {{ isInternal: boolean, root: string, barrels: string[] }} `root` holds the component's folder
 */
export function componentHome(component) {
  const { paths } = project;
  const spec = resolve(paths.specs, component, `${component}.md`);
  const isInternal =
    existsSync(spec) &&
    isInternalSpec(parseSpec(readFileSync(spec, 'utf8')).meta);
  return isInternal
    ? {
        isInternal,
        root: paths.internalComponents,
        barrels: [paths.internalBarrel],
      }
    : { isInternal, root: paths.components, barrels: paths.barrels };
}

/**
 * The one table of what a build may touch, used by the hooks before a write and
 * by the scope gate after it. Anything unlisted is denied. Lowercased because
 * macOS treats `Specs/` and `specs/` as the same folder. The build's PR body is
 * open too: it's prose for /pr, which verifies the build itself.
 *
 * A page build may change the app's code folders. Its own spec and the other
 * page specs it builds on take amendments the approver approves at the prompt,
 * as do the app's settings, because they can loosen a check. The app's
 * dependencies and every package stay closed: a library change has its own flow.
 *
 * @param {string} file Path relative to the repo root
 * @param {string} component Lowercase spec name, as in the spec's file name
 * @param {'component' | 'page'} [kind] What the build makes, found from the spec when left out
 * @returns {'allow' | 'ask' | 'deny'} `ask` means only a person can approve it.
 */
export function classifyPath(file, component, kind = buildKind(component)) {
  const path = file.toLowerCase();
  if (path === `node_modules/.cache/skills/implement/${component}/body.md`) {
    return 'allow';
  }
  if (kind === 'page') {
    // A code folder itself too, such as `prettier --write <pages.app>/app`.
    if (PAGE_OPEN.some((prefix) => `${path}/`.startsWith(prefix))) {
      return 'allow';
    }
    if (
      PAGE_SETTINGS.includes(path) ||
      (path.startsWith(`${PAGE_SPECS}/`) && path.endsWith('.md'))
    ) {
      return 'ask';
    }
  } else {
    const { root, barrels } = componentHome(component);
    const folder = `${lower(root)}/${toComponentFolderKey(component)}`;
    if (
      path === folder ||
      path.startsWith(`${folder}/`) ||
      barrels.map(lower).includes(path)
    ) {
      return 'allow';
    }
    // The build's own spec Markdown is an amendment the approver approves at the
    // prompt, as a shared rule is. Its facts come from Figma, so they never change here.
    if (path === `${SPECS}/${component}/${component}.md`) return 'ask';
  }
  return SHARED_RULES.some((prefix) => path.startsWith(prefix))
    ? 'ask'
    : 'deny';
}

/** @param {string} file */
export function hashFile(file) {
  const path = resolve(file);
  return existsSync(path)
    ? createHash('sha256').update(readFileSync(path)).digest('hex')
    : null;
}

/**
 * Shared-rule edits a person approved, recorded by the hook after the prompt.
 *
 * @param {string} cache
 * @returns {Record<string, string>} File to the hash that was approved.
 */
export function readApprovals(cache) {
  const path = resolve(cache, 'approvals.json');
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

/**
 * What preflight recorded. No record means preflight hasn't passed, and the
 * base lives here so the author can't pick one that hides its changes.
 *
 * @param {string} cache
 * @returns {{ staging: boolean, step: boolean, base: string } | null}
 */
export function readRun(cache) {
  const path = resolve(cache, 'run.json');
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

export const MAX_REVIEW_ROUNDS = 3;
export const MAX_INVALID_REPORTS = 2;
// A report that fails only on how it cites its evidence may be rerun this
// many times per run without counting toward the invalid limit.
export const MAX_FORMAT_RETRIES = 1;
const REPORT = /^report-(\d+)\.md$/;

/**
 * `retried` holds reports that failed only on citation format, which don't
 * count toward the invalid limit. `history` keeps every report a reset set
 * aside: rounds as they were, and invalid or retried ones by verdict.
 *
 * @param {string} cache
 * @returns {{ rounds: { file: string, verdict: string, treeHash: string, flagged: string[] }[], invalid: string[], retried: string[], history: { file: string, verdict: string, flagged?: string[] }[], resets: number }}
 */
export function readReviewState(cache) {
  const path = resolve(cache, 'rounds.json');
  const empty = {
    rounds: [],
    invalid: [],
    retried: [],
    history: [],
    resets: 0,
  };
  return existsSync(path)
    ? { ...empty, ...JSON.parse(readFileSync(path, 'utf8')) }
    : empty;
}

/**
 * @param {string} cache
 * @param {ReturnType<typeof readReviewState>} state
 */
export function writeReviewState(cache, state) {
  mkdirSync(resolve(cache), { recursive: true });
  writeFileSync(resolve(cache, 'rounds.json'), JSON.stringify(state, null, 2));
}

/**
 * Starts the review rounds over, keeping the ones used in `history`. Only the
 * approver gives more rounds: by running /implement again, or by approving
 * `check-review.js --reset` at the hook's prompt.
 *
 * @param {string} cache
 * @returns {boolean} Whether there were rounds to reset.
 */
export function resetReviewRounds(cache) {
  const state = readReviewState(cache);
  if (
    state.rounds.length === 0 &&
    state.invalid.length === 0 &&
    state.retried.length === 0
  ) {
    return false;
  }
  // Every report stays recorded, so none reads as new to the next reviewer.
  writeReviewState(cache, {
    rounds: [],
    invalid: [],
    retried: [],
    history: [
      ...state.history,
      ...state.rounds,
      ...state.invalid.map((file) => ({ file, verdict: 'INVALID' })),
      ...state.retried.map((file) => ({ file, verdict: 'RETRIED' })),
    ],
    resets: state.resets + 1,
  });
  return true;
}

/**
 * @param {ReturnType<typeof readReviewState>} state
 * @returns {string | null} Why another reviewer may not start, if it may not.
 */
export function findReviewLimit({ rounds, invalid }) {
  const failures = rounds.filter(({ verdict }) => verdict === 'FAIL').length;
  if (failures >= MAX_REVIEW_ROUNDS) {
    return `${failures} review rounds have failed, which is the limit. Only ${project.approver} can decide what happens next.`;
  }
  return invalid.length >= MAX_INVALID_REPORTS
    ? `${invalid.length} reports were invalid, which is the limit. Show ${project.approver}.`
    : null;
}

/**
 * @param {ReturnType<typeof readReviewState>} state
 * @param {string} file
 * @returns {boolean}
 */
export function isReportRecorded(
  { rounds, history, invalid, retried = [] },
  file,
) {
  return (
    invalid.includes(file) ||
    retried.includes(file) ||
    [...rounds, ...history].some((entry) => entry.file === file)
  );
}

/**
 * @param {ReturnType<typeof readReviewState>} state
 * @param {string} hash
 * @returns {boolean} Whether the most recent review passed this exact code.
 */
export function hasPassingReview({ rounds }, hash) {
  const last = rounds.at(-1);
  return last?.verdict === 'PASS' && last.treeHash === hash;
}

const reportNumbers = (cache) => {
  const directory = resolve(cache);
  return existsSync(directory)
    ? readdirSync(directory)
        .map((file) => Number(file.match(REPORT)?.[1] ?? 0))
        .filter(Boolean)
    : [];
};

/** @param {string} cache */
export function latestReport(cache) {
  const numbers = reportNumbers(cache);
  return numbers.length > 0 ? `report-${Math.max(...numbers)}.md` : null;
}

/**
 * Past every report on disk and every one recorded, so a deleted report's
 * number is never reused.
 *
 * @param {string} cache
 */
export function nextReport(cache) {
  const { rounds, history, invalid, retried } = readReviewState(cache);
  const recorded = [
    ...[...rounds, ...history].map(({ file }) => file),
    ...invalid,
    ...retried,
  ].map((file) => Number(file?.match(REPORT)?.[1] ?? 0));
  return `report-${Math.max(0, ...reportNumbers(cache), ...recorded) + 1}.md`;
}

/** @param {string[]} args */
export function git(args) {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  return { ok: result.status === 0, output: result.stdout.trim() };
}

/**
 * Where a build's spec, facts and cache live. A page has no facts: its spec
 * names the Figma frames it matches, and the review compares screenshots.
 *
 * @param {string} component Lowercase spec name, as in the spec's file name.
 * @returns {{ kind: 'component' | 'page', spec: string, facts: string | null, cache: string }}
 */
export function componentPaths(component, skill = 'implement') {
  const cache = `node_modules/.cache/${skill}/${component}`;
  if (buildKind(component) === 'page') {
    return {
      kind: 'page',
      spec: `${project.pages.specs}/${component}.md`,
      facts: null,
      cache,
    };
  }
  const { specs } = project.paths;
  return {
    kind: 'component',
    spec: `${specs}/${component}/${component}.md`,
    facts: `${specs}/${component}/${component}.facts.json`,
    cache,
  };
}

/** Hashes the reviewed files as they are on disk, committed or not. */
export function treeHash() {
  const { output } = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    ...REVIEWED_PATHS,
  ]);
  const hash = createHash('sha256');
  for (const file of output.split('\n').filter(Boolean).sort()) {
    hash.update(file);
    try {
      hash.update(fingerprintContent(file, readFileSync(resolve(file))));
    } catch {
      hash.update('deleted');
    }
  }
  return hash.digest('hex').slice(0, 16);
}

/**
 * One short hash per reviewed file, so a gate run can tell which files changed
 * since the last one passed.
 *
 * @returns {Record<string, string>}
 */
export function fileHashes() {
  const { output } = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    ...REVIEWED_PATHS,
  ]);
  const hashes = {};
  for (const file of output.split('\n').filter(Boolean).sort()) {
    let content;
    try {
      content = fingerprintContent(file, readFileSync(resolve(file)));
    } catch {
      content = 'deleted';
    }
    hashes[file] = createHash('sha256')
      .update(content)
      .digest('hex')
      .slice(0, 16);
  }
  return hashes;
}

/**
 * The files whose content differs between two `fileHashes()` maps, added and
 * deleted ones included.
 *
 * @param {Record<string, string>} before
 * @param {Record<string, string>} after
 * @returns {string[]}
 */
export function changedFiles(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((file) => before[file] !== after[file])
    .sort();
}

export const REVIEW_HOOK_ERROR = 'review-hook-error.txt';
