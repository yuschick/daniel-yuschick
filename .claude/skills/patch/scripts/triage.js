import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import {
  LOCKFILE,
  branchFor,
  fetchAlerts,
  fetchCodeScanning,
  fetchDependabotPulls,
  planVersions,
  readLockfile,
  worstSeverity,
  writeState,
} from './patch.js';

/*
 ** Step 1. With no arguments, lists every package with an open alert, easiest
 ** first: a fix inside the installed major, then by severity. With
 ** `--package <name>`, plans that package and starts its run.
 */

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];
const PARENT_LINES = 25;

const index = process.argv.indexOf('--package');
const only = index === -1 ? null : process.argv[index + 1];

const installed = readLockfile(readFileSync(LOCKFILE, 'utf8'));
const pulls = fetchDependabotPulls();
const packages = fetchAlerts().map((entry) => {
  const versions = planVersions({
    alerts: entry.alerts,
    installed: [...(installed.get(entry.name) ?? [])],
  }).filter(({ alerts }) => alerts.length > 0);
  return {
    ...entry,
    versions,
    severity: worstSeverity(entry.alerts),
    crossesMajor: versions.some(({ crossesMajor }) => crossesMajor),
    pull:
      pulls.find(({ title }) =>
        new RegExp(
          `\\bbump ${entry.name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\b`,
        ).test(title),
      ) ?? null,
  };
});

const describe = ({ alerts, crossesMajor, name, pull, severity, versions }) =>
  `${name} · ${severity} · ${alerts.length} alert${alerts.length === 1 ? '' : 's'} (#${alerts.map(({ number }) => number).join(', #')}) · ${versions.map(({ target, version }) => `${version} → ${target ?? 'no fix yet'}`).join(', ') || 'no vulnerable version installed'} · ${crossesMajor ? 'new major' : 'same major'}${pull ? ` · Dependabot PR #${pull.number}` : ''}`;

if (!only) {
  const queue = packages.sort(
    (one, two) =>
      Number(one.crossesMajor) - Number(two.crossesMajor) ||
      SEVERITY_ORDER.indexOf(one.severity) -
        SEVERITY_ORDER.indexOf(two.severity) ||
      one.name.localeCompare(two.name),
  );
  const scanning = fetchCodeScanning();
  console.log(`Dependabot: ${queue.length} packages with open alerts`);
  for (const entry of queue) console.log(`- ${describe(entry)}`);
  console.log(
    scanning === null
      ? 'Code scanning: no analysis yet'
      : `Code scanning: ${scanning.length} open alerts (not handled by /patch yet)`,
  );
  if (pulls.length > 0) {
    console.log(
      `Dependabot PRs: ${pulls.map(({ number }) => `#${number}`).join(', ')}`,
    );
  }
  const next = queue.find(({ versions }) => versions.length > 0);
  console.log(next ? `NEXT: ${next.name}` : 'NOTHING TO PATCH');
  process.exit(0);
}

const entry = packages.find(({ name }) => name === only);
if (!entry) {
  console.error(`${only} has no open alert.`);
  process.exit(1);
}
if (entry.versions.length === 0) {
  console.log(
    `${only}: the lockfile installs no version an alert covers. Check GitHub's rescan before patching.`,
  );
  process.exit(1);
}

const why = spawnSync('pnpm', ['why', only, '-r', '--depth', '2'], {
  encoding: 'utf8',
});

writeState({
  package: only,
  branch: branchFor(only),
  startedAt: new Date().toISOString(),
  alerts: entry.alerts,
  severity: entry.severity,
  versions: entry.versions,
  crossesMajor: entry.crossesMajor,
  pull: entry.pull,
  checks: [],
  reviews: [],
  gates: [],
  outcome: null,
});

console.log(describe(entry));
for (const alert of entry.alerts) {
  console.log(
    `- #${alert.number} ${alert.severity}: ${alert.summary} (${alert.range}; fixed in ${alert.patched ?? 'no release'}) ${alert.url}`,
  );
}
console.log(`\nWho installs it (pnpm why, depth 2):`);
console.log(
  why.stdout.trim().split('\n').slice(0, PARENT_LINES).join('\n') ||
    why.stderr.trim(),
);
console.log(`\nBRANCH: ${branchFor(only)}`);
console.log(
  entry.crossesMajor
    ? 'FIX: the patched version is a new major. Try a parent update first; an override across a major needs the approver.'
    : 'FIX: try `pnpm update -r <name>` first; an override only if a parent’s range blocks it.',
);
