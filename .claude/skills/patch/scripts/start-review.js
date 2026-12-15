import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  REVIEW_ROUNDS,
  STATE_ROOT,
  WORKSPACE,
  baseRef,
  fixHash,
  packageArgument,
  readState,
  stateFolder,
} from './patch.js';

/*
 ** Step 4. Writes the dependency-reviewer's whole prompt, from the state and
 ** the files: the alerts, every version the lockfile changed, the manifests'
 ** diff, who installs the package and where each changed package's source is.
 */

const name = packageArgument();
const state = readState(name);
const check = state.checks.at(-1);

if (!check?.passed || check.fixHash !== fixHash()) {
  console.error('check-patch.js must pass on this exact fix first.');
  process.exit(1);
}
if (check.reviewReasons.length === 0) {
  console.log('REVIEW: NOT NEEDED');
  process.exit(0);
}
if (state.reviews.length >= REVIEW_ROUNDS) {
  console.error(
    `This patch has had its ${REVIEW_ROUNDS} reviews. The approver settles what’s left.`,
  );
  process.exit(1);
}

const run = (command, args) =>
  spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  }).stdout.trim();

const folder = path.join(
  stateFolder(name),
  `review-${state.reviews.length + 1}`,
);
rmSync(folder, { force: true, recursive: true });
mkdirSync(folder, { recursive: true });
const write = (file, text) => {
  writeFileSync(path.join(folder, file), `${text}\n`);
  return path.resolve(folder, file);
};

const sources = check.changes
  .filter(({ added }) => added.length > 0)
  .map(({ name: changed, added, removed }) => {
    const repository = run('pnpm', [
      'view',
      `${changed}@${added.at(-1)}`,
      'repository.url',
    ]);
    return `- ${changed}: ${removed.join(', ') || 'new'} → ${added.join(', ')}; source: ${repository || 'unknown'}`;
  });
const manifests = run('git', [
  'diff',
  baseRef(),
  '--',
  WORKSPACE,
  ':(glob)**/package.json',
]);

const prompt = `Follow ${path.resolve('.claude/skills/patch/references/dependency-review.md')} exactly. Use only Read, Grep, Glob and WebFetch, and change no file.

Package: ${name}
Why a review is required: ${check.reviewReasons.join('; ')}

The open alerts this fixes:
${state.alerts.map((alert) => `- #${alert.number} ${alert.severity}: ${alert.summary} (${alert.range}; fixed in ${alert.patched}) ${alert.url}`).join('\n')}

Every package the lockfile changed, and where its source is:
${sources.join('\n')}

The manifests' and ${WORKSPACE}'s changes: ${write('manifests.diff', manifests || '(none)')}
Who installs ${name}: ${write('why.txt', run('pnpm', ['why', name, '-r', '--depth', '2']))}`;

// Tells the hook that the next dependency-reviewer to stop is this one
writeFileSync(
  path.join(STATE_ROOT, 'waiting.json'),
  JSON.stringify({ folder: path.resolve(folder) }),
);
console.log(write('prompt.md', prompt));
