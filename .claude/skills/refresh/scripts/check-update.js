import { articleSlug } from './article.js';
import { readUpdate } from './read-update.js';
import { checkUpdate, sortFindings } from './update.js';

const { after, before, claims, file, strayFiles } =
  await readUpdate(articleSlug());
const { findings } = file;
const errors = [
  ...strayFiles.map((name) => `${name}: an update doesn’t change this file.`),
  ...checkUpdate({
    after,
    before,
    claims,
    findings,
    today: new Date().toISOString().slice(0, 10),
  }),
];

for (const error of errors) console.error(error);
const { leftOut, shown } = sortFindings({ before, findings });
console.log(
  errors.length === 0
    ? `UPDATE: PASS (${shown.length} findings shown, ${leftOut.length} left out, the original text is unchanged)`
    : 'UPDATE: FAIL',
);
process.exitCode = errors.length === 0 ? 0 : 1;
