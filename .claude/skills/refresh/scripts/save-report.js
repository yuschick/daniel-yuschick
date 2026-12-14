import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { readReport } from '../../_shared/scripts/check-review.js';
import { git } from '../../_shared/scripts/verification.js';

/*
 ** Claude Code runs this when a finding-reviewer stops (SubagentStop, from
 ** settings.json). It keeps the reviewer's own words, so the author never
 ** passes them along. Nothing happens unless start-review.js is waiting.
 */

const input = JSON.parse(readFileSync(0, 'utf8'));
process.chdir(input.cwd ?? process.cwd());
const root = git(['rev-parse', '--show-toplevel']);
if (root.ok) process.chdir(root.output);

const waiting = 'node_modules/.cache/skills/refresh/waiting.json';
if (existsSync(waiting)) {
  const { folder } = JSON.parse(readFileSync(waiting, 'utf8'));
  const report = readReport(input, '"findings"');
  if (report !== null) writeFileSync(path.join(folder, 'report.md'), report);
  rmSync(waiting);
}
