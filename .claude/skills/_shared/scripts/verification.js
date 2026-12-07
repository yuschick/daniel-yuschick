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

import { project } from './project.js';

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
const COMPONENTS = lower(project.paths.components);
const BARRELS = project.paths.barrels.map(lower);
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

/**
 * The one table of what a build may touch, used by the hooks before a write and
 * by the scope gate after it. Anything unlisted is denied. Lowercased because
 * macOS treats `Specs/` and `specs/` as the same folder. The build's PR body is
 * open too: it's prose for /pr, which verifies the build itself.
 *
 * @param {string} file Path relative to the repo root
 * @param {string} component Lowercase component name, as in the spec's file name
 * @returns {'allow' | 'ask' | 'deny'} `ask` means only a person can approve it.
 */
export function classifyPath(file, component) {
  const path = file.toLowerCase();
  const folder = `${COMPONENTS}/${toComponentFolderKey(component)}`;
  if (
    path === folder ||
    path.startsWith(`${folder}/`) ||
    BARRELS.includes(path) ||
    path === `node_modules/.cache/skills/implement/${component}/body.md`
  ) {
    return 'allow';
  }
  // The build's own spec Markdown is an amendment the approver approves at the
  // prompt, as a shared rule is. Its facts come from Figma, so they never change here.
  if (path === `${SPECS}/${component}/${component}.md`) return 'ask';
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
const REPORT = /^report-(\d+)\.md$/;

/**
 * @param {string} cache
 * @returns {{ rounds: { file: string, verdict: string, treeHash: string, flagged: string[] }[], invalid: string[], history: object[], resets: number }}
 */
export function readReviewState(cache) {
  const path = resolve(cache, 'rounds.json');
  return existsSync(path)
    ? JSON.parse(readFileSync(path, 'utf8'))
    : { rounds: [], invalid: [], history: [], resets: 0 };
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
  if (state.rounds.length === 0 && state.invalid.length === 0) return false;
  writeReviewState(cache, {
    rounds: [],
    invalid: [],
    history: [...state.history, ...state.rounds],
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
export function isReportRecorded({ rounds, history, invalid }, file) {
  return (
    invalid.includes(file) ||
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

/** @param {string} cache */
export function nextReport(cache) {
  return `report-${Math.max(0, ...reportNumbers(cache)) + 1}.md`;
}

/** @param {string[]} args */
export function git(args) {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  return { ok: result.status === 0, output: result.stdout.trim() };
}

/** @param {string} component Lowercase component name, as in the spec's file name. */
export function componentPaths(component, skill = 'implement') {
  const { specs } = project.paths;
  return {
    spec: `${specs}/${component}/${component}.md`,
    facts: `${specs}/${component}/${component}.facts.json`,
    cache: `node_modules/.cache/${skill}/${component}`,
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
      hash.update(readFileSync(resolve(file)));
    } catch {
      hash.update('deleted');
    }
  }
  return hash.digest('hex').slice(0, 16);
}

export const REVIEW_HOOK_ERROR = 'review-hook-error.txt';
