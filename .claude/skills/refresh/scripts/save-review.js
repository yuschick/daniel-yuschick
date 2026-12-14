import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

import { articleSlug, ledgerPath, reviewFolder } from './article.js';
import { applyReview, parseReport } from './ledger.js';

// The report a hook kept when the reviewer stopped (save-report.js).
const slug = articleSlug();
const report = `${reviewFolder(slug)}/report.md`;
if (!existsSync(report)) {
  throw new Error(
    'No report was saved. Run start-review.js, then the reviewer.',
  );
}
const file = ledgerPath(slug, 'findings.json');
const { errors, findings } = applyReview({
  findings: JSON.parse(readFileSync(file, 'utf8')),
  review: parseReport(readFileSync(report, 'utf8')),
});

for (const error of errors) console.error(error);
if (errors.length === 0) {
  writeFileSync(file, `${JSON.stringify(findings, null, 2)}\n`);
  rmSync(report);
}
console.log(errors.length === 0 ? 'REVIEW: SAVED' : 'REVIEW: INVALID');
process.exitCode = errors.length === 0 ? 0 : 1;
