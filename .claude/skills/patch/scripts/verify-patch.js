import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import {
  MAIN_ROOT,
  STATE_ROOT,
  baseCommit,
  baseRef,
  describeSite,
  fixHash,
  itemArgument,
  readJson,
  readState,
  reviewReasons,
  writeState,
} from './patch.js';
import { compareSites, readSite } from './site.js';

/*
 ** Proves the fix breaks nothing and changes nothing anyone sees.
 **
 ** First the gates: install, lint, types, build, every test (the Storybook
 ** stories in Chromium included) and format, one task at a time, so the
 ** laptop stays usable. Then the site: every prerendered page and every CSS
 ** and JS file, compared with a build of the default branch. Identical means
 ** the fix changed nothing anyone sees; anything else needs a cold review.
 **
 ** `--baseline` only builds the default branch's site, so a sweep can do it
 ** while its workers fix. Each item's gates hold only for its exact fix.
 */

const OUTPUT_TAIL_LINES = 40;
const CACHE = `--cache-dir=${path.join(MAIN_ROOT, '.turbo/cache')}`;
const BASELINE = path.join(STATE_ROOT, 'baseline');
const TREE = path.join(BASELINE, 'tree');
const buildFolder = (root) => path.join(root, project.pages.app, '.next');

const GATES = [
  { name: 'install', command: 'pnpm install --frozen-lockfile' },
  {
    name: 'turbo',
    command: `pnpm turbo run lint check-types build test --ui=stream --continue --concurrency=1 ${CACHE}`,
  },
  { name: 'format', command: 'pnpm format:check' },
];

const tail = (text) =>
  text
    .replace(/\u001b\[[0-9;]*m/g, '')
    .trim()
    .split('\n')
    .slice(-OUTPUT_TAIL_LINES)
    .join('\n');

function run(command, cwd = process.cwd()) {
  const { status, stdout, stderr } = spawnSync(command, {
    cwd,
    shell: true,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  return { passed: status === 0, output: `${stdout}${stderr}` };
}

/** The default branch's site at a commit, built once and kept. */
function ensureBaseline(commit) {
  const file = path.join(BASELINE, `${commit}.json`);
  if (existsSync(file) && existsSync(buildFolder(TREE))) {
    const head = git(['-C', TREE, 'rev-parse', 'HEAD']).output;
    if (head === commit) return readJson(file);
  }
  mkdirSync(BASELINE, { recursive: true });
  const steps = existsSync(TREE)
    ? [[`git checkout --quiet --detach ${commit}`, TREE]]
    : [[`git worktree add --quiet --detach "${TREE}" ${commit}`, MAIN_ROOT]];
  steps.push(
    ['pnpm install --frozen-lockfile', TREE],
    [
      `pnpm turbo run build --filter=${project.pages.package} --ui=stream --concurrency=1 ${CACHE}`,
      TREE,
    ],
  );
  for (const [command, cwd] of steps) {
    const result = run(command, cwd);
    if (!result.passed) {
      throw new Error(
        `The baseline build failed: ${command}\n${tail(result.output)}`,
      );
    }
  }
  const site = readSite(buildFolder(TREE));
  writeFileSync(file, JSON.stringify(site));
  return site;
}

if (process.argv.includes('--baseline')) {
  git(['fetch', '--quiet', 'origin', project.defaultBranch]);
  const commit = git(['rev-parse', baseRef()]).output;
  const site = ensureBaseline(commit);
  console.log(
    `BASELINE: ${commit.slice(0, 7)}, ${Object.keys(site.pages).length} page files`,
  );
  process.exit(0);
}

const item = itemArgument();
const state = readState(item);
const hash = fixHash();
const check = state.checks.at(-1);
if (!check?.passed || check.fixHash !== hash) {
  console.error('check-patch.js must pass on this exact fix first.');
  process.exit(1);
}

const started = Date.now();
const results = GATES.map(({ name, command }) => {
  const { passed, output } = run(command);
  return { name, passed, tail: tail(output) };
});
const passed = results.every((result) => result.passed);

let site = null;
if (passed) {
  const commit = baseCommit();
  const before = ensureBaseline(commit);
  site = {
    baseline: commit,
    pageFiles: Object.keys(before.pages).length,
    ...compareSites(before, readSite(buildFolder(process.cwd()))),
  };
}

state.gates.push({
  at: new Date().toISOString(),
  seconds: Math.round((Date.now() - started) / 1000),
  fixHash: hash,
  passed,
  failed: results.filter((result) => !result.passed).map(({ name }) => name),
  site,
});
writeState(state);

for (const result of results.filter((result) => !result.passed)) {
  console.error(`\n== ${result.name} failed ==\n${result.tail}`);
}
console.log(
  results
    .map(({ name, passed: ok }) => `${name}: ${ok ? 'pass' : 'FAIL'}`)
    .join(' · '),
);
if (site) {
  console.log(
    site.isUnchanged
      ? `SITE: UNCHANGED (${site.pageFiles} page files and every CSS and JS file match ${site.baseline.slice(0, 7)})`
      : `SITE: CHANGED (${describeSite(site)}): ${site.pages
          .slice(0, 10)
          .map(({ page }) => page)
          .join(', ')}`,
  );
}
console.log(passed ? 'VERIFY: PASS' : 'VERIFY: FAIL');
if (passed) {
  const reasons = reviewReasons(state);
  console.log(
    reasons.length > 0
      ? `REVIEW: REQUIRED (${reasons.join('; ')})`
      : 'REVIEW: NOT NEEDED',
  );
}
process.exit(passed ? 0 : 1);
