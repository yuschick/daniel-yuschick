import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

import { project } from '../../_shared/scripts/project.js';
import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { reasonsToCheck, takeSnapshot } from './changes.js';

// Decides, with no model, which articles need a full check. With `--save` it
// records what one article's check rested on, once the check is done.
const isAll = process.argv.includes('--all');
const isSave = process.argv.includes('--save');
const now = new Date().toISOString().slice(0, 10);

/** Whether a file is an article: it exports one named for itself. */
async function isArticle(slug) {
  try {
    await loadArticle(slug);
    return true;
  } catch {
    return false;
  }
}

const files = readdirSync(project.articles.content)
  .filter((file) => /^[a-z0-9-]+\.ts$/i.test(file))
  .map((file) => file.replace(/\.ts$/, ''))
  .filter((slug) => !project.articles.outOfScope.includes(slug));
const slugs = isAll
  ? (
      await Promise.all(
        files.map(async (slug) => ((await isArticle(slug)) ? [slug] : [])),
      )
    ).flat()
  : [articleSlug()];

if (isAll && isSave) throw new Error('Save one article at a time.');

for (const slug of slugs) {
  const read = (file) => {
    const path = ledgerPath(slug, file);
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
  };
  const before = read('snapshot.json');
  const findings = read('findings.json');
  const ledger = read('claims.json');
  if (!findings || !ledger) {
    console.log(`CHECK ${slug}\n  It has never been checked.`);
    continue;
  }
  const after = await takeSnapshot({
    article: await loadArticle(slug),
    checkedAt: now,
    findings,
    ledger,
  });
  if (isSave) {
    writeFileSync(
      ledgerPath(slug, 'snapshot.json'),
      `${JSON.stringify(after, null, 2)}\n`,
    );
    console.log(`SAVED ${slug}`);
    continue;
  }
  const reasons = reasonsToCheck({ after, before, now });
  console.log(
    reasons.length === 0
      ? `SKIP ${slug}`
      : [`CHECK ${slug}`, ...reasons.map((reason) => `  ${reason}`)].join('\n'),
  );
}
