import { readFileSync } from 'node:fs';

import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import {
  LOCKFILE,
  WORKSPACE,
  changedFiles,
  diffLockfiles,
  fixHash,
  isFixFile,
  majorOf,
  packageArgument,
  packageForBranch,
  publishTimes,
  readBaseLockfile,
  readLockfile,
  readState,
  stillVulnerable,
  writeState,
} from './patch.js';

/*
 ** Step 3. Proves the fix from the files, not from what the session says:
 ** no installed version an open alert covers, nothing changed but the
 ** dependency files, and no new version younger than the cooldown. Then it
 ** decides whether the fix needs a cold review.
 **
 ** `--pr` is /pr's check of a patch branch: the gates passed on this exact
 ** fix, and the lockfile is still clean. It reads no network.
 */

const DAY = 24 * 60 * 60 * 1000;
const isPr = process.argv.includes('--pr');
const branch = git(['branch', '--show-current']).output;
const name = isPr ? packageForBranch(branch) : packageArgument();
if (!name) {
  console.error(`No /patch run for ${branch}. Run /patch on this machine.`);
  process.exit(1);
}

const state = readState(name);
const errors = [];
const files = changedFiles();
const lockfile = readLockfile(readFileSync(LOCKFILE, 'utf8'));
const installed = lockfile.get(name) ?? new Set();
const vulnerable = stillVulnerable({ alerts: state.alerts, installed });

for (const file of files.filter((file) => !isFixFile(file))) {
  errors.push(
    `${file} changed. A patch changes only manifests, ${LOCKFILE}, ${WORKSPACE} and the run log.`,
  );
}

if (isPr) {
  if (state.outcome === 'blocked') {
    const extra = files.filter((file) => file !== project.patch.runs);
    if (extra.length > 0) {
      errors.push(
        `A blocked run records only the run log, not ${extra.join(', ')}.`,
      );
    }
  } else {
    if (vulnerable.length > 0) {
      errors.push(
        `${name} ${vulnerable.join(', ')} is still installed, and an open alert covers it.`,
      );
    }
    const gates = state.gates.at(-1);
    if (!gates?.passed || gates.fixHash !== fixHash()) {
      errors.push(
        'The gates must pass on this exact fix. Run verify-patch.js.',
      );
    }
  }
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(errors.length === 0 ? 'PATCH: PASS' : 'PATCH: FAIL');
  process.exit(errors.length === 0 ? 0 : 1);
}

if (vulnerable.length > 0) {
  errors.push(
    `${name} ${vulnerable.join(', ')} is still installed, and an open alert covers it.`,
  );
}

const changes = diffLockfiles(readBaseLockfile(), lockfile);
if (changes.length === 0) errors.push(`${LOCKFILE} hasn’t changed.`);

// A release that just landed is the one a hijacked account would publish.
const now = Date.now();
const young = [];
for (const { name: changed, added } of changes) {
  if (added.length === 0) continue;
  const times = publishTimes(changed);
  for (const version of added) {
    const published = times?.[version];
    if (!published) {
      errors.push(`Couldn’t read when ${changed}@${version} was published.`);
      continue;
    }
    const days = (now - Date.parse(published)) / DAY;
    if (days < project.patch.minReleaseAgeDays) {
      young.push(`${changed}@${version} (${days.toFixed(1)} days)`);
    }
  }
}
if (young.length > 0) {
  errors.push(
    `Published less than ${project.patch.minReleaseAgeDays} days ago: ${young.join(', ')}. Pick an older patched version, or wait.`,
  );
}

const own = changes.find((change) => change.name === name);
const alsoChanged = changes.filter((change) => change.name !== name);
const reasons = [
  ...files
    .filter((file) => file !== LOCKFILE && file !== project.patch.runs)
    .map((file) => `${file} changed`),
  ...(own?.added.some((version) =>
    own.removed.every((old) => majorOf(old) !== majorOf(version)),
  )
    ? [`${name} moves to a new major`]
    : []),
  ...(alsoChanged.length > 0
    ? [
        `${alsoChanged.length} other packages changed: ${alsoChanged.map((change) => change.name).join(', ')}`,
      ]
    : []),
];

const passed = errors.length === 0;
state.checks.push({
  at: new Date().toISOString(),
  passed,
  fixHash: fixHash(),
  errors,
  changes,
  reviewReasons: reasons,
});
writeState(state);

for (const error of errors) console.error(`ERROR: ${error}`);
for (const { name: changed, added, removed } of changes) {
  console.log(
    `- ${changed}: ${removed.join(', ') || 'new'} → ${added.join(', ') || 'removed'}`,
  );
}
console.log(passed ? 'PATCH: PASS' : 'PATCH: FAIL');
if (passed) {
  console.log(
    reasons.length > 0
      ? `REVIEW: REQUIRED (${reasons.join('; ')})`
      : `REVIEW: NOT NEEDED (only ${name} changed in the lockfile, inside its major)`,
  );
}
process.exit(passed ? 0 : 1);
