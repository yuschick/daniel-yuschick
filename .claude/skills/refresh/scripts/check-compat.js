import { readFileSync } from 'node:fs';

import { articleSlug, ledgerPath } from './article.js';
import { compatSummary, compatVersion, findKeys } from './compat.js';

const find = process.argv.indexOf('--find');

if (find !== -1) {
  console.log(findKeys(process.argv[find + 1].toLowerCase()).join('\n'));
} else {
  const { claims } = JSON.parse(
    readFileSync(ledgerPath(articleSlug(), 'claims.json'), 'utf8'),
  );
  const keys = [...new Set(claims.flatMap(({ compat }) => compat ?? []))];
  console.log(`MDN browser-compat-data ${compatVersion}`);
  console.log(JSON.stringify(keys.map(compatSummary), null, 2));
}
