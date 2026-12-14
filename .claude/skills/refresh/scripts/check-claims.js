import { readFileSync } from 'node:fs';

import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { checkClaims } from './ledger.js';

const slug = articleSlug();
const ledger = JSON.parse(
  readFileSync(ledgerPath(slug, 'claims.json'), 'utf8'),
);
const errors = checkClaims({ article: await loadArticle(slug), ledger });

for (const error of errors) console.error(error);
console.log(
  errors.length === 0
    ? `CLAIMS: PASS (${ledger.claims.length})`
    : 'CLAIMS: FAIL',
);
process.exitCode = errors.length === 0 ? 0 : 1;
