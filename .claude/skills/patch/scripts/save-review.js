import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  fixHash,
  itemArgument,
  readState,
  readVerdict,
  stateFolder,
  writeState,
} from './patch.js';

/*
 ** Records a reviewer's verdict from the report the hook saved, never from a
 ** summary of it.
 */

const item = itemArgument();
const state = readState(item);
const round = state.reviews.length + 1;
const file = path.join(stateFolder(item), `review-${round}`, 'report.md');
if (!existsSync(file)) {
  console.error(
    `No report for round ${round}. Start the reviewer with the prompt from start-review.js.`,
  );
  process.exit(1);
}

const { verdict, findings } = readVerdict(readFileSync(file, 'utf8'));
if (!verdict) {
  console.error('The report has no VERDICT line. Run the review again.');
  process.exit(1);
}
state.reviews.push({
  round,
  at: new Date().toISOString(),
  fixHash: fixHash(),
  verdict,
  findings,
});
writeState(state);
for (const { level, text } of findings) console.log(`- [${level}] ${text}`);
console.log(`REVIEW: ${verdict}`);
process.exit(verdict === 'PASS' ? 0 : 1);
