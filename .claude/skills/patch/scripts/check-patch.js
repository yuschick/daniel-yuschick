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
  isManifest,
  isRecordFile,
  isTestFile,
  itemArgument,
  itemForBranch,
  majorOf,
  publishTimes,
  readBaseLockfile,
  readLockfile,
  readState,
  reviewReasons,
  stillVulnerable,
  workspaceOf,
  writeState,
} from './patch.js';

/*
 ** Proves the fix from the files, not from what the session says, then
 ** decides whether it needs a cold review.
 **
 ** A dependency fix: no installed version an open alert covers, nothing
 ** changed but dependency files, and no new version younger than the cooldown.
 ** A code fix: no dependency changes, every change inside the alert's
 ** workspace, and a test. A code fix is always reviewed.
 **
 ** `--pr` is /pr's check of a patch branch: the gates, and any review the fix
 ** needs, passed on this exact fix. It reads no network.
 */

const DAY = 24 * 60 * 60 * 1000;
const isPr = process.argv.includes('--pr');
const files = changedFiles();
const report = (errors, extra = []) => {
  for (const error of errors) console.error(`ERROR: ${error}`);
  for (const line of extra) console.log(line);
  console.log(errors.length === 0 ? 'PATCH: PASS' : 'PATCH: FAIL');
  process.exit(errors.length === 0 ? 0 : 1);
};

if (isPr) {
  // A sweep's summary, or a blocked run, records and changes nothing else.
  const fixes = files.filter((file) => !isRecordFile(file));
  if (fixes.length === 0) report([], ['Records only.']);

  const branch = git(['branch', '--show-current']).output;
  const item = itemForBranch(branch);
  if (!item) report([`No /patch run for ${branch} on this machine.`]);
  const state = readState(item);
  const errors = [];
  if (state.outcome === 'blocked') {
    errors.push(`A blocked run records only its run, not ${fixes.join(', ')}.`);
  }
  if (state.kind === 'dependency') {
    const installed = readLockfile(readFileSync(LOCKFILE, 'utf8')).get(item);
    const vulnerable = stillVulnerable({
      alerts: state.alerts,
      installed: installed ?? [],
    });
    if (vulnerable.length > 0) {
      errors.push(
        `${item} ${vulnerable.join(', ')} is still installed, and an open alert covers it.`,
      );
    }
  }
  const hash = fixHash();
  const gates = state.gates.at(-1);
  if (!gates?.passed || gates.fixHash !== hash) {
    errors.push('The gates must pass on this exact fix. Run verify-patch.js.');
  }
  const review = state.reviews.at(-1);
  if (
    reviewReasons(state).length > 0 &&
    (review?.verdict !== 'PASS' || review.fixHash !== hash)
  ) {
    errors.push('This fix needs a passing cold review on this exact fix.');
  }
  report(errors);
}

const item = itemArgument();
const state = readState(item);
const errors = [];
const reasons = [];
const lines = [];
let changes = [];

if (state.kind === 'code') {
  const fixes = files.filter((file) => !isRecordFile(file));
  const home = workspaceOf(state.alert.path);
  if (fixes.length === 0) errors.push('Nothing has changed yet.');
  for (const file of fixes.filter(isManifest)) {
    errors.push(
      `${file} changed. A code fix adds no dependency; that's the approver's decision.`,
    );
  }
  for (const file of fixes.filter(
    (file) => !isManifest(file) && workspaceOf(file) !== home,
  )) {
    errors.push(`${file} is outside ${home}, where the alert is.`);
  }
  if (!fixes.some(isTestFile)) {
    errors.push(
      `No test changed. Add one in ${home} that fails before the fix.`,
    );
  }
  if (!fixes.includes(state.alert.path)) {
    lines.push(
      `NOTE: ${state.alert.path} itself didn't change. The review checks the alert is still fixed.`,
    );
  }
  reasons.push('a code fix is always reviewed');
  lines.push(...fixes.map((file) => `- ${file}`));
} else {
  const lockfile = readLockfile(readFileSync(LOCKFILE, 'utf8'));
  const vulnerable = stillVulnerable({
    alerts: state.alerts,
    installed: lockfile.get(item) ?? [],
  });
  for (const file of files.filter((file) => !isFixFile(file))) {
    errors.push(
      `${file} changed. A dependency fix changes only manifests, ${LOCKFILE}, ${WORKSPACE} and its records.`,
    );
  }
  if (vulnerable.length > 0) {
    errors.push(
      `${item} ${vulnerable.join(', ')} is still installed, and an open alert covers it.`,
    );
  }
  changes = diffLockfiles(readBaseLockfile(), lockfile);
  if (changes.length === 0) errors.push(`${LOCKFILE} hasn’t changed.`);

  // A release that just landed is the one a hijacked account would publish.
  const young = [];
  for (const { name, added } of changes) {
    if (added.length === 0) continue;
    const times = publishTimes(name);
    for (const version of added) {
      const published = times?.[version];
      if (!published) {
        errors.push(`Couldn’t read when ${name}@${version} was published.`);
        continue;
      }
      const days = (Date.now() - Date.parse(published)) / DAY;
      if (days < project.patch.minReleaseAgeDays) {
        young.push(`${name}@${version} (${days.toFixed(1)} days)`);
      }
    }
  }
  if (young.length > 0) {
    errors.push(
      `Published less than ${project.patch.minReleaseAgeDays} days ago: ${young.join(', ')}. Pick an older patched version, or wait.`,
    );
  }

  const own = changes.find((change) => change.name === item);
  const others = changes.filter((change) => change.name !== item);
  reasons.push(
    ...files
      .filter((file) => file !== LOCKFILE && !isRecordFile(file))
      .map((file) => `${file} changed`),
  );
  if (
    own?.added.some((version) =>
      own.removed.every((old) => majorOf(old) !== majorOf(version)),
    )
  ) {
    reasons.push(`${item} moves to a new major`);
  }
  if (others.length > 0) {
    reasons.push(
      `${others.length} other packages changed: ${others.map((change) => change.name).join(', ')}`,
    );
  }
  lines.push(
    ...changes.map(
      ({ name, added, removed }) =>
        `- ${name}: ${removed.join(', ') || 'new'} → ${added.join(', ') || 'removed'}`,
    ),
  );
}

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

if (passed) {
  lines.push(
    reasons.length > 0
      ? `REVIEW: REQUIRED (${reasons.join('; ')})`
      : `REVIEW: NOT YET (only ${item} changed in the lockfile, inside its major; the site comparison decides)`,
  );
}
report(errors, lines);
