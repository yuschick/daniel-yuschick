import { readFileSync } from 'node:fs';

import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { allSources, checkClaims, checkFindings } from './ledger.js';
import { fetchPage, pageSays } from './sources.js';

const slug = articleSlug();
const read = (file) => JSON.parse(readFileSync(ledgerPath(slug, file), 'utf8'));
const ledger = read('claims.json');
const findings = read('findings.json');
const errors = [
  ...checkClaims({ article: await loadArticle(slug), ledger }),
  ...checkFindings({ findings, ledger }),
];

const pages = new Map();

const sources = allSources(findings);

if (errors.length === 0) {
  for (const { for: id, quote, url } of sources) {
    if (url === undefined) continue;
    try {
      if (!pages.has(url)) pages.set(url, await fetchPage(url));
      if (!pageSays({ html: pages.get(url), quote })) {
        errors.push(`${id}: ${url} doesn’t say “${quote}”.`);
      }
    } catch (error) {
      errors.push(`${id}: couldn’t read ${url} (${error.message}).`);
    }
  }
}

for (const error of errors) console.error(error);
console.log(
  errors.length === 0
    ? `FINDINGS: PASS (${findings.findings.length} findings, ${sources.length} citations confirmed)`
    : 'FINDINGS: FAIL',
);
process.exitCode = errors.length === 0 ? 0 : 1;
