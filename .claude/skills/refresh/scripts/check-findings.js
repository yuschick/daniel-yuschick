import { readFileSync } from 'node:fs';

import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { checkClaims, checkFindings } from './ledger.js';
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

if (errors.length === 0) {
  for (const { id, sources } of findings.findings) {
    for (const { quote, url } of sources) {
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
}

for (const error of errors) console.error(error);
const citations = findings.findings.flatMap(({ sources }) => sources).length;
console.log(
  errors.length === 0
    ? `FINDINGS: PASS (${findings.findings.length} findings, ${citations} citations found on their pages)`
    : 'FINDINGS: FAIL',
);
process.exitCode = errors.length === 0 ? 0 : 1;
