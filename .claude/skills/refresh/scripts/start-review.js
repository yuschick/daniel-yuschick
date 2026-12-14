import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { compatSummary } from './compat.js';
import { allSources, coldFindings } from './ledger.js';
import { fetchPage, readableLines } from './sources.js';

// The reviewer gets the whole text of every cited page as a file, because its
// own page reader cuts a long specification short.
const slug = articleSlug();
const folder = path.resolve('node_modules/.cache/skills/refresh', slug);
const read = (file) => JSON.parse(readFileSync(ledgerPath(slug, file), 'utf8'));
const write = (file, text) => {
  writeFileSync(path.join(folder, file), `${text}\n`);
  return path.join(folder, file);
};

const findings = read('findings.json');
const sources = allSources(findings);
const { date } = await loadArticle(slug);

rmSync(folder, { force: true, recursive: true });
mkdirSync(folder, { recursive: true });

const pages = [];
for (const url of new Set(sources.flatMap((source) => source.url ?? []))) {
  const file = `page-${pages.length + 1}.txt`;
  pages.push(`- ${url}: ${write(file, readableLines(await fetchPage(url)))}`);
}
const keys = [...new Set(sources.flatMap(({ compat }) => compat ?? []))];
const compat = Object.fromEntries(
  keys.map((key) => [key, compatSummary(key) ?? null]),
);

const prompt = `Follow ${path.resolve('.claude/skills/refresh/references/finding-review.md')} exactly. Use only Read, Grep, Glob and WebFetch, and change no file.

The article was published on ${date}.

Article: ${path.resolve(project.articles.content, `${slug}.ts`)}
Claims: ${path.resolve(ledgerPath(slug, 'claims.json'))}
Findings: ${write('findings.json', JSON.stringify(coldFindings(findings), null, 2))}
MDN compat data: ${write('compat.json', JSON.stringify(compat, null, 2))}

The full text of each cited page, saved by a script just now:
${pages.join('\n')}`;

console.log(write('prompt.md', prompt));
