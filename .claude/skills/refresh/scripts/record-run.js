import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import { articleSlug, ledgerPath } from './article.js';
import { summarizeRun } from './runs.js';

// Reads the result of `claude -p --output-format json` from stdin.
const slug = articleSlug();
const at = process.argv.indexOf('--kind');
const kind = at === -1 ? 'check' : process.argv[at + 1];
const file = path.join(project.articles.ledgers, 'runs.json');
const findings = JSON.parse(
  readFileSync(
    process.argv.includes('--findings')
      ? process.argv[process.argv.indexOf('--findings') + 1]
      : ledgerPath(slug, 'findings.json'),
    'utf8',
  ),
);
const run = summarizeRun({
  findings,
  kind,
  result: JSON.parse(readFileSync(0, 'utf8')),
  slug,
});
const runs = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];

writeFileSync(file, `${JSON.stringify([...runs, run], null, 2)}\n`);
console.log(JSON.stringify(run, null, 2));
