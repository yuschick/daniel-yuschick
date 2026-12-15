import { readFileSync } from 'node:fs';

import {
  LOCKFILE,
  fetchAlerts,
  fetchCodeScanning,
  fetchDependabotPulls,
  planVersions,
  readLockfile,
  worstSeverity,
} from './patch.js';

/*
 ** Every open item, easiest first: dependency fixes inside the installed
 ** major, then code fixes, then new majors, each by severity. A sweep takes
 ** them all; a single run takes the first.
 */

const SEVERITY_ORDER = [
  'critical',
  'high',
  'medium',
  'error',
  'low',
  'warning',
  'note',
];

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** @param {{ kind: string, crossesMajor?: boolean }} item */
const effort = ({ crossesMajor, kind }) =>
  kind === 'code' ? 1 : crossesMajor ? 2 : 0;

export function buildQueue() {
  const installed = readLockfile(readFileSync(LOCKFILE, 'utf8'));
  const pulls = fetchDependabotPulls();
  const dependencies = fetchAlerts().map((entry) => {
    const versions = planVersions({
      alerts: entry.alerts,
      installed: [...(installed.get(entry.name) ?? [])],
    }).filter(({ alerts }) => alerts.length > 0);
    return {
      item: entry.name,
      kind: 'dependency',
      alerts: entry.alerts,
      versions,
      severity: worstSeverity(entry.alerts),
      crossesMajor: versions.some(({ crossesMajor }) => crossesMajor),
      isFixable: versions.length > 0,
      pull:
        pulls.find(({ title }) =>
          new RegExp(`\\bbump ${escape(entry.name)}\\b`).test(title),
        ) ?? null,
    };
  });
  const scanning = fetchCodeScanning();
  const code = (scanning ?? []).map((alert) => ({
    item: `alert-${alert.number}`,
    kind: 'code',
    alert,
    severity: alert.severity,
    isFixable: true,
  }));
  const queue = [...dependencies, ...code].sort(
    (one, two) =>
      effort(one) - effort(two) ||
      SEVERITY_ORDER.indexOf(one.severity) -
        SEVERITY_ORDER.indexOf(two.severity) ||
      one.item.localeCompare(two.item),
  );
  return { queue, isScanning: scanning !== null, pulls };
}

/** One line per item, for the approver and the sweep. */
export function describeItem(entry) {
  if (entry.kind === 'code') {
    const { alert } = entry;
    return `${entry.item} · ${alert.severity} · ${alert.rule} · ${alert.path}:${alert.line} · code fix`;
  }
  const { alerts, crossesMajor, item, pull, severity, versions } = entry;
  return `${item} · ${severity} · ${alerts.length} alert${alerts.length === 1 ? '' : 's'} (#${alerts.map(({ number }) => number).join(', #')}) · ${versions.map(({ target, version }) => `${version} → ${target ?? 'no fix yet'}`).join(', ') || 'no vulnerable version installed'} · ${crossesMajor ? 'new major' : 'same major'}${pull ? ` · Dependabot PR #${pull.number}` : ''}`;
}
