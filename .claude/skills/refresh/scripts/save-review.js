import { readFileSync, writeFileSync } from 'node:fs';

import { articleSlug, ledgerPath } from './article.js';
import { applyReview } from './ledger.js';

// Reads the reviewer's JSON block, unedited, from stdin.
const file = ledgerPath(articleSlug(), 'findings.json');
const { errors, findings } = applyReview({
  findings: JSON.parse(readFileSync(file, 'utf8')),
  review: JSON.parse(readFileSync(0, 'utf8')),
});

for (const error of errors) console.error(error);
if (errors.length === 0) {
  writeFileSync(file, `${JSON.stringify(findings, null, 2)}\n`);
}
console.log(errors.length === 0 ? 'REVIEW: SAVED' : 'REVIEW: INVALID');
process.exitCode = errors.length === 0 ? 0 : 1;
