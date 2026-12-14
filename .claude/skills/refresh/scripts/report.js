import { readFileSync } from 'node:fs';

import { articleSlug, ledgerPath, loadArticle } from './article.js';
import { describeChangedOn, describeSource } from './ledger.js';

const slug = articleSlug();
const read = (file) => JSON.parse(readFileSync(ledgerPath(slug, file), 'utf8'));
const { claims } = read('claims.json');
const {
  asOf,
  findings,
  missed = [],
  questions,
  unchanged,
} = read('findings.json');
const article = await loadArticle(slug);
const claimOf = (id) => claims.find((claim) => claim.id === id);
const place = ({ block }) =>
  typeof block === 'number' ? `block ${block}` : block;

const lines = [
  `# ${article.title}`,
  '',
  `Published ${article.date}, checked ${asOf}: ${claims.length} claims, ${findings.length} findings, ${unchanged.length} unchanged.`,
];

for (const finding of findings) {
  const { change, changedOn, decision, id, review, significance, sources } =
    finding;
  lines.push(
    '',
    `## ${id} · ${significance} · ${describeChangedOn(changedOn)}`,
    '',
    change,
    '',
    'The article says:',
    '',
    ...finding.claims.map((claimId) => {
      const claim = claimOf(claimId);
      return `- ${claimId} (${place(claim)}): “${claim.quote}”`;
    }),
    '',
    'The sources say:',
    '',
    ...sources.map((source) => `- ${describeSource(source)}`),
    '',
    `Review: ${review ? `${review.verdict}. ${review.reason}` : 'not run'}`,
    `Decision: ${decision ? `${decision.verdict}. ${decision.note ?? ''}`.trim() : 'waiting'}`,
  );
}

lines.push(
  '',
  '## Unchanged',
  '',
  ...unchanged.map(
    ({ claim, reason, review }) =>
      `- ${claim}: ${claimOf(claim).claim} ${reason} Review: ${review?.verdict ?? 'not run'}.`,
  ),
);
if (missed.length > 0) {
  lines.push('', '## The reviewer says we missed', '');
  for (const { block, change, url } of missed) {
    lines.push(`- Block ${block}: ${change} (${url})`);
  }
}
if (questions.length > 0) {
  lines.push('', '## Questions', '', ...questions.map((text) => `- ${text}`));
}
console.log(lines.join('\n'));
