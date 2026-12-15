import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import {
  REVIEW_ROUNDS,
  STATE_ROOT,
  WORKSPACE,
  baseCommit,
  fixHash,
  itemArgument,
  readState,
  reviewReasons,
  stateFolder,
} from './patch.js';

/*
 ** Writes a patch-reviewer's whole prompt from the state and the files. Its
 ** first lines name the item and the folder its report goes in, which is how
 ** the hook files the report and the run log counts its cost, even with
 ** several reviewers running at once.
 */

const MAX_PAGES = 8;
const item = itemArgument();
const state = readState(item);
const hash = fixHash();
const reasons = reviewReasons(state);
const gates = state.gates.at(-1);

if (!gates?.passed || gates.fixHash !== hash) {
  console.error('verify-patch.js must pass on this exact fix first.');
  process.exit(1);
}
if (reasons.length === 0) {
  console.log('REVIEW: NOT NEEDED');
  process.exit(0);
}
if (state.reviews.length >= REVIEW_ROUNDS) {
  console.error(
    `This item has had its ${REVIEW_ROUNDS} reviews. The approver settles what’s left.`,
  );
  process.exit(1);
}

const run = (command, args) =>
  spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  }).stdout.trim();

const folder = path.join(
  stateFolder(item),
  `review-${state.reviews.length + 1}`,
);
rmSync(folder, { force: true, recursive: true });
mkdirSync(folder, { recursive: true });
const write = (file, text) => {
  writeFileSync(path.join(folder, file), `${text}\n`);
  return path.join(folder, file);
};

// The pages the fix changed, before and after, so the reviewer reads the difference
const site = gates.site;
const pages = [];
for (const { page } of site?.pages.slice(0, MAX_PAGES) ?? []) {
  const pageFolder = path.join(project.pages.app, '.next/server/app');
  const before = path.join(STATE_ROOT, 'baseline/tree', pageFolder, page);
  const after = path.resolve(pageFolder, page);
  const name = page.replaceAll('/', '__');
  if (existsSync(before))
    copyFileSync(before, path.join(folder, `before-${name}`));
  if (existsSync(after))
    copyFileSync(after, path.join(folder, `after-${name}`));
  pages.push(
    `- ${page}: ${path.join(folder, `before-${name}`)} → ${path.join(folder, `after-${name}`)}`,
  );
}
const siteText = !site
  ? ''
  : site.isUnchanged
    ? `\nThe built site is byte for byte the same as ${site.baseline.slice(0, 7)} on ${project.defaultBranch}: ${site.pageFiles} page files and every CSS and JS file.`
    : `\nThe built site changed from ${site.baseline.slice(0, 7)} on ${project.defaultBranch}: ${site.pages.length} page files, ${site.assets.css} CSS and ${site.assets.js} JS files differ (names and build IDs masked). Decide whether a visitor would see or feel the difference.${pages.length > 0 ? `\n${pages.join('\n')}` : ''}`;

const diff = run('git', [
  'diff',
  baseCommit(),
  '--',
  '.',
  `:(exclude)${project.patch.runs}`,
  `:(exclude)${project.paths.evalsLog}`,
  `:(exclude)pnpm-lock.yaml`,
]);
const procedure =
  state.kind === 'code' ? 'code-review.md' : 'dependency-review.md';

const body =
  state.kind === 'code'
    ? `The code-scanning alert:
- #${state.alert.number} ${state.alert.severity} ${state.alert.rule}: ${state.alert.description}
- At ${state.alert.path}:${state.alert.line}: ${state.alert.message}
- ${state.alert.url}

The fix, without its records: ${write('fix.diff', diff || '(none)')}`
    : `The open alerts this fixes:
${state.alerts.map((alert) => `- #${alert.number} ${alert.severity}: ${alert.summary} (${alert.range}; fixed in ${alert.patched}) ${alert.url}`).join('\n')}

Every package the lockfile changed, and where its source is:
${state.checks
  .at(-1)
  .changes.filter(({ added }) => added.length > 0)
  .map(({ name, added, removed }) => {
    const repository = run('pnpm', [
      'view',
      `${name}@${added.at(-1)}`,
      'repository.url',
    ]);
    return `- ${name}: ${removed.join(', ') || 'new'} → ${added.join(', ')}; source: ${repository || 'unknown'}`;
  })
  .join('\n')}

The manifests' and ${WORKSPACE}'s changes: ${write('manifests.diff', diff || '(none)')}
Who installs ${item}: ${write('why.txt', run('pnpm', ['why', item, '-r', '--depth', '2']))}`;

const prompt = `Item: ${item}
Report folder: ${folder}

Follow ${path.resolve('.claude/skills/patch/references', procedure)} exactly. Use only Read, Grep, Glob and WebFetch, and change no file. The repo is at ${process.cwd()}.

Why a review is required: ${reasons.join('; ')}

${body}
${siteText}`;

console.log(write('prompt.md', prompt));
