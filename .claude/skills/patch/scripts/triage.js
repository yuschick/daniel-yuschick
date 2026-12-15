import { spawnSync } from 'node:child_process';

import {
  branchFor,
  fetchCodeAlert,
  itemArgument,
  writeState,
} from './patch.js';
import { buildQueue, describeItem } from './queue.js';

/*
 ** With no arguments, lists every open item, easiest first. With
 ** `--package <name>` or `--alert <number>`, plans that item and starts its
 ** run: what's vulnerable, the fix to aim for, and its branch.
 */

const PARENT_LINES = 25;
const hasItem = process.argv.some(
  (arg) => arg === '--package' || arg === '--alert',
);
const { queue, isScanning, pulls } = buildQueue();

if (!hasItem) {
  console.log(`${queue.length} open items`);
  for (const entry of queue) console.log(`- ${describeItem(entry)}`);
  if (!isScanning) console.log('Code scanning: no analysis yet');
  if (pulls.length > 0) {
    console.log(
      `Dependabot PRs: ${pulls.map(({ number }) => `#${number}`).join(', ')}`,
    );
  }
  const fixable = queue.filter(({ isFixable }) => isFixable);
  console.log(
    fixable.length > 0
      ? `ITEMS: ${fixable.map(({ item }) => item).join(' ')}`
      : 'NOTHING TO PATCH',
  );
  process.exit(0);
}

const item = itemArgument();
const entry = queue.find((candidate) => candidate.item === item);
if (!entry) {
  console.error(`${item} has no open alert.`);
  process.exit(1);
}
if (!entry.isFixable) {
  console.log(
    `${item}: the lockfile installs no version an alert covers. Check GitHub's rescan before patching.`,
  );
  process.exit(1);
}

const base = {
  item,
  kind: entry.kind,
  branch: branchFor(item),
  startedAt: new Date().toISOString(),
  severity: entry.severity,
  checks: [],
  reviews: [],
  gates: [],
  outcome: null,
};

console.log(describeItem(entry));
if (entry.kind === 'code') {
  const alert = fetchCodeAlert(entry.alert.number);
  writeState({ ...base, alert });
  console.log(`${alert.url}\n${alert.description}\n${alert.message}`);
  if (alert.help) console.log(`\nThe rule's help:\n${alert.help}`);
  console.log(`\nBRANCH: ${branchFor(item)}`);
  console.log(
    `FIX: change ${alert.path} around line ${alert.line}, with a test in the same workspace that fails before the fix. Follow references/code-fixing.md.`,
  );
} else {
  writeState({
    ...base,
    alerts: entry.alerts,
    versions: entry.versions,
    crossesMajor: entry.crossesMajor,
    pull: entry.pull,
  });
  for (const alert of entry.alerts) {
    console.log(
      `- #${alert.number} ${alert.severity}: ${alert.summary} (${alert.range}; fixed in ${alert.patched ?? 'no release'}) ${alert.url}`,
    );
  }
  const why = spawnSync('pnpm', ['why', item, '-r', '--depth', '2'], {
    encoding: 'utf8',
  });
  console.log(`\nWho installs it (pnpm why, depth 2):`);
  console.log(
    why.stdout.trim().split('\n').slice(0, PARENT_LINES).join('\n') ||
      why.stderr.trim(),
  );
  console.log(`\nBRANCH: ${branchFor(item)}`);
  console.log(
    entry.crossesMajor
      ? 'FIX: the patched version is a new major. Try a parent update first; an override across a major needs the approver.'
      : 'FIX: try `pnpm update -r <name>` first; an override only if a parent’s range blocks it.',
  );
}
