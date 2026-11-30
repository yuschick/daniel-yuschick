import { rmSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { git } from '../../_shared/scripts/verification.js';
import {
  BUDGETS,
  classifyCache,
  listCaches,
  loadBranches,
  loadPullRequests,
  newestModified,
} from './tidy.js';

/*
 ** Deletes the named caches, each only if it's stale when this runs. It
 ** classifies them again rather than trusting the audit, so a branch that
 ** reopened since then keeps its cache.
 */

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    stale: { type: 'boolean', default: false },
    'grace-days': { type: 'string', default: String(BUDGETS.graceDays) },
  },
});
if (positionals.length === 0 && !values.stale) {
  console.error(
    'Usage: prune-caches.js <cache path>... | --stale [--grace-days <n>]',
  );
  process.exit(1);
}

const now = Date.now();
const pulls = loadPullRequests();
const branches = loadBranches();
const current = git(['branch', '--show-current']).output;
const entries = new Map(listCaches().map((entry) => [entry.path, entry]));
const targets = values.stale ? [...entries.keys()] : positionals;
let refused = 0;

for (const path of targets) {
  const entry = entries.get(path.replace(/\/+$/, ''));
  if (!entry) {
    console.error(`REFUSED ${path}: not a cache folder the audit lists.`);
    refused += 1;
    continue;
  }
  const { stale, reason } = classifyCache({
    entry,
    modified: newestModified(entry.path),
    now,
    pulls,
    branches,
    current,
    graceDays: Number(values['grace-days']),
  });
  if (!stale) {
    if (!values.stale) {
      console.error(`REFUSED ${entry.path}: ${reason}.`);
      refused += 1;
    }
    continue;
  }
  rmSync(entry.path, { recursive: true, force: true });
  console.log(`DELETED ${entry.path}: ${reason}.`);
}

process.exitCode = refused > 0 ? 1 : 0;
