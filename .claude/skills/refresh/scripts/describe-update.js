import { inlineText } from './article.js';
import { describeChangedOn, describeSource } from './ledger.js';
import { findReplacements, newUpdates, sortFindings } from './update.js';

/** Text as GitHub shows it: no HTML from `<color>`, no mention from `@supports`. */
const plain = (text) =>
  text
    .replace(/\s+/g, ' ')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replace(/@(?=\w)/g, '@<!-- -->');

const list = (items) =>
  [...new Set(items)].map((item) => `- ${item}`).join('\n');

function describeFinding({ changes, claims, finding }) {
  const { change, changedOn, changeIds, id, review, significance, sources } =
    finding;
  const quotes = claims.filter((claim) => finding.claims.includes(claim.id));
  const notes = changes.filter((entry) => changeIds.includes(entry.id));
  return [
    `### ${id} · ${significance} · ${describeChangedOn(changedOn)}`,
    plain(change),
    `**The article says**\n\n${list(quotes.map(({ quote }) => `“${plain(quote)}”`))}`,
    `**The update says**\n\n${list(
      notes.map(
        ({ text, title }) =>
          `**${plain(title)}:** ${plain(text.map(inlineText).join(' '))}`,
      ),
    )}`,
    `**The sources say**\n\n${list(sources.map((source) => plain(describeSource(source))))}`,
    `**Cold review:** ${review ? `${review.verdict}. ${plain(review.reason)}` : 'not run'}`,
  ].join('\n\n');
}

/**
 * The PR's body, as sections. A script writes it from the ledger, so what the
 * approver reads is what was checked.
 *
 * @returns {Record<string, string>}
 */
export function describeUpdate({ after, before, claims, file }) {
  const { findings, missed = [], questions = [], unchanged } = file;
  const { leftOut, shown } = sortFindings({ before, findings });
  const [update] = newUpdates({ after, before });
  const replacements = findReplacements({ after, before });
  const others = [
    ...leftOut.map(
      ({ change, decision, id, review }) =>
        `${id}: ${plain(change)} (${decision ? 'rejected' : (review?.verdict ?? 'not reviewed')}: ${plain(decision?.note ?? review?.reason ?? '')})`,
    ),
    ...missed.map(
      ({ block, change, url }) =>
        `The reviewer says block ${block} was missed: ${plain(change)} (${url})`,
    ),
  ];
  return {
    'What’s Changed?': update
      ? `${plain(update.summary)}\n\nFindings shown: ${shown.length}. Claims checked: ${claims.length}.`
      : `Nothing in the article is out of date. This records the check of ${claims.length} claims, so the next one is cheaper.`,
    ...(update && {
      Findings: shown
        .map((finding) =>
          describeFinding({ changes: update.changes, claims, finding }),
        )
        .join('\n\n'),
    }),
    ...(replacements.length > 0 && {
      'Replaced in place': list(
        replacements.map(
          ({ from, to }) => `“${plain(from)}” is now “${plain(to)}”`,
        ),
      ),
    }),
    ...(others.length > 0 && { 'Left out': list(others) }),
    ...(questions.length > 0 && { Questions: list(questions.map(plain)) }),
    'How it was checked': list([
      'Each quote is on its live page, and each version matches MDN’s compat data.',
      'A cold reviewer tried to disprove each finding.',
      'The original text is unchanged, apart from what’s listed as replaced in place.',
      `${unchanged.length} claims still hold.`,
    ]),
    ...(update && {
      'Before merging': list([
        'Read each note on the preview, in light and dark.',
        `The update is dated ${update.date}. Change it if this merges on another day.`,
      ]),
    }),
  };
}
