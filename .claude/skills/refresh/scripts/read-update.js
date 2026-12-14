import { readFileSync } from 'node:fs';

import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import { ledgerPath, loadArticle, parseArticle } from './article.js';

function run(args) {
  const { ok, output } = git(args);
  if (!ok) throw new Error(`git ${args.join(' ')} failed: ${output}`);
  return output;
}

/**
 * An article before and after this branch, with its ledger and the files the
 * branch changed that an update has no business changing.
 */
export async function readUpdate(slug) {
  const base = run(['merge-base', `origin/${project.defaultBranch}`, 'HEAD']);
  const file = `${project.articles.content}/${slug}.ts`;
  const allowed = [
    file,
    `${project.articles.ledgers}/${slug}/`,
    `${project.articles.ledgers}/runs.json`,
    `${project.paths.evalsLog}/`,
  ];
  const read = (name) =>
    JSON.parse(readFileSync(ledgerPath(slug, name), 'utf8'));
  return {
    after: await loadArticle(slug),
    before: await parseArticle(run(['show', `${base}:${file}`]), slug),
    claims: read('claims.json').claims,
    file: read('findings.json'),
    strayFiles: run(['diff', '--name-only', base])
      .split('\n')
      .filter(
        (changed) =>
          changed && !allowed.some((prefix) => changed.startsWith(prefix)),
      ),
  };
}
