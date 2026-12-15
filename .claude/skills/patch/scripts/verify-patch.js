import { spawnSync } from 'node:child_process';

import { fixHash, packageArgument, readState, writeState } from './patch.js';

/*
 ** Step 5. Proves the site still installs, lints, type-checks, builds and
 ** passes every test, the Storybook stories in Chromium included, on this
 ** exact fix. One task at a time, so the laptop stays usable. /pr accepts the
 ** result only while the fix is unchanged.
 */

const OUTPUT_TAIL_LINES = 40;
const GATES = [
  { name: 'install', command: 'pnpm install --frozen-lockfile' },
  {
    name: 'turbo',
    command:
      'pnpm turbo run lint check-types build test --ui=stream --continue --concurrency=1',
  },
  { name: 'format', command: 'pnpm format:check' },
];

const name = packageArgument();
const state = readState(name);
const hash = fixHash();
const check = state.checks.at(-1);
const review = state.reviews.at(-1);

if (!check?.passed || check.fixHash !== hash) {
  console.error('check-patch.js must pass on this exact fix first.');
  process.exit(1);
}
if (
  check.reviewReasons.length > 0 &&
  (review?.verdict !== 'PASS' || review.fixHash !== hash)
) {
  console.error(
    'This fix needs a passing cold review first (start-review.js).',
  );
  process.exit(1);
}

const started = Date.now();
const results = GATES.map(({ name: gate, command }) => {
  const { status, stdout, stderr } = spawnSync(command, {
    shell: true,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  return {
    name: gate,
    passed: status === 0,
    tail: `${stdout}${stderr}`
      .replace(/\u001b\[[0-9;]*m/g, '')
      .trim()
      .split('\n')
      .slice(-OUTPUT_TAIL_LINES)
      .join('\n'),
  };
});
const passed = results.every((result) => result.passed);

state.gates.push({
  at: new Date().toISOString(),
  seconds: Math.round((Date.now() - started) / 1000),
  fixHash: hash,
  passed,
  failed: results
    .filter((result) => !result.passed)
    .map((result) => result.name),
});
if (passed) state.outcome = 'fixed';
writeState(state);

for (const result of results.filter((result) => !result.passed)) {
  console.error(`\n== ${result.name} failed ==\n${result.tail}`);
}
console.log(
  results
    .map((result) => `${result.name}: ${result.passed ? 'pass' : 'FAIL'}`)
    .join(' · '),
);
console.log(passed ? 'VERIFY: PASS' : 'VERIFY: FAIL');
process.exit(passed ? 0 : 1);
