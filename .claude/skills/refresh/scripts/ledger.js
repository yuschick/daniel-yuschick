import { createHash } from 'node:crypto';

import { blockText, originalBody } from './article.js';
import { compatEntry, compatSummary } from './compat.js';
import { isSource } from './sources.js';

export const CLAIM_KINDS = ['support', 'api', 'behavior', 'standard', 'link'];
export const SIGNIFICANCE = ['significant', 'minor'];
export const VERDICTS = ['upheld', 'refuted', 'uncertain'];
export const DECISIONS = ['accepted', 'edited', 'rejected'];

const DATE = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;

/** A date, or the dates of the drafts or releases either side of a change. */
function isChangedOn(value) {
  if (value === null) return true;
  if (typeof value === 'string') return DATE.test(value);
  const { after, by } = value;
  return (
    DATE.test(by) && (after === undefined || (DATE.test(after) && after < by))
  );
}

/** A change's date, in words. */
export function describeChangedOn(value) {
  if (value === null) return 'no date';
  if (typeof value === 'string') return value;
  return value.after
    ? `after ${value.after}, by ${value.by}`
    : `by ${value.by}`;
}

const isText = (value) => typeof value === 'string' && value.trim().length > 0;

/**
 * What's wrong with one source. It's a page and its exact words, or a feature
 * in MDN's compat data and what the data says of it: the version each browser
 * first supported it in, or `null` when the data doesn't have the feature.
 */
function checkSource({ compat, quote, support, url }) {
  if (compat === undefined) {
    return [
      ...(isSource(url) ? [] : [`${url} isn’t an allowed source.`]),
      ...(isText(quote) ? [] : [`${url} has no quote.`]),
    ];
  }
  const summary = compatSummary(compat);
  if (support === null) {
    return summary ? [`MDN does have data for ${compat}.`] : [];
  }
  const versions = Object.entries(support ?? {});
  if (versions.length === 0) return [`${compat} says nothing.`];
  return versions
    .filter(
      ([browser, version]) => summary?.browsers[browser]?.version !== version,
    )
    .map(
      ([browser, version]) =>
        `MDN’s data doesn’t give ${compat} as ${browser} ${version}.`,
    );
}

/** The text a claim quotes: a block of the body, or a field around it. */
function placeText(article, block) {
  if (block === 'summary') return article.summary;
  if (block === 'keyPoints') return article.keyPoints?.join('\n');
  const source = originalBody(article)[block];
  return source && blockText(source);
}

function duplicates(values) {
  return [
    ...new Set(
      values.filter((value, index) => values.indexOf(value) !== index),
    ),
  ];
}

/** @returns {string[]} What's wrong with the claims, if anything. */
export function checkClaims({ article, ledger }) {
  const errors = [];
  if (ledger.slug !== article.slug)
    errors.push('The slug is another article’s.');
  for (const id of duplicates(ledger.claims.map((claim) => claim.id))) {
    errors.push(`${id}: used twice.`);
  }
  for (const { block, claim, compat = [], id, kind, quote } of ledger.claims) {
    if (!/^C\d+$/.test(id)) errors.push(`${id}: not a claim ID.`);
    if (!CLAIM_KINDS.includes(kind))
      errors.push(`${id}: unknown kind ${kind}.`);
    if (!isText(claim)) errors.push(`${id}: says nothing.`);
    const text = placeText(article, block);
    if (text === undefined) errors.push(`${id}: no block ${block}.`);
    else if (!isText(quote) || !text.includes(quote)) {
      errors.push(`${id}: block ${block} doesn’t say that.`);
    }
    for (const key of compat) {
      if (!compatEntry(key)) errors.push(`${id}: MDN has no data for ${key}.`);
    }
  }
  // The TL;DR and the summary are what most people read, so all of it is checked
  const isClaimed = (block, text) =>
    ledger.claims.some(
      (claim) =>
        claim.block === block &&
        isText(claim.quote) &&
        text.includes(claim.quote),
    );
  for (const point of article.keyPoints ?? []) {
    if (!isClaimed('keyPoints', point)) {
      errors.push(`No claim covers the key point “${point}”`);
    }
  }
  if (!isClaimed('summary', article.summary)) {
    errors.push('No claim covers the summary.');
  }
  return errors;
}

/** @returns {string[]} What's wrong with the findings, if anything. */
export function checkFindings({ findings: file, ledger }) {
  const errors = [];
  const claimIds = ledger.claims.map(({ id }) => id);
  const found = file.findings.flatMap(({ claims }) => claims);
  const unchanged = file.unchanged.map(({ claim }) => claim);

  for (const id of duplicates(file.findings.map((finding) => finding.id))) {
    errors.push(`${id}: used twice.`);
  }
  for (const id of claimIds) {
    if (!found.includes(id) && !unchanged.includes(id)) {
      errors.push(`${id}: neither changed nor unchanged.`);
    }
    if (found.includes(id) && unchanged.includes(id)) {
      errors.push(`${id}: both changed and unchanged.`);
    }
  }
  for (const id of [...found, ...unchanged]) {
    if (!claimIds.includes(id)) errors.push(`${id}: not in the ledger.`);
  }
  for (const { claim, reason, sources = [] } of file.unchanged) {
    if (!isText(reason)) errors.push(`${claim}: unchanged, with no reason.`);
    for (const error of sources.flatMap(checkSource)) {
      errors.push(`${claim}: ${error}`);
    }
  }
  for (const finding of file.findings) {
    const { change, changedOn, claims, decision, id, review } = finding;
    if (claims.length === 0) errors.push(`${id}: about no claim.`);
    if (!isText(change)) errors.push(`${id}: doesn’t say what changed.`);
    if (!isChangedOn(changedOn)) {
      errors.push(
        `${id}: changedOn is a date, { after, by }, or null when no source gives one.`,
      );
    }
    if (!SIGNIFICANCE.includes(finding.significance)) {
      errors.push(`${id}: unknown significance.`);
    }
    if (finding.sources.length === 0) errors.push(`${id}: has no source.`);
    for (const error of finding.sources.flatMap(checkSource)) {
      errors.push(`${id}: ${error}`);
    }
    if (review && !VERDICTS.includes(review.verdict)) {
      errors.push(`${id}: unknown review verdict.`);
    }
    if (decision && !DECISIONS.includes(decision.verdict)) {
      errors.push(`${id}: unknown decision.`);
    }
  }
  return errors;
}

/** How many rounds one check gets before the approver settles what's left. */
export const REVIEW_ROUNDS = 2;

/** The parts of a finding or an unchanged claim that a review judges. */
function reviewedText({
  change,
  changedOn,
  claim,
  claims,
  reason,
  significance,
  sources = [],
}) {
  return createHash('sha256')
    .update(
      JSON.stringify({
        change,
        changedOn,
        claim,
        claims,
        reason,
        significance,
        sources,
      }),
    )
    .digest('hex')
    .slice(0, 16);
}

/** Whether an item still needs a review: it has none, it changed, or it failed. */
export function needsReview(item) {
  return (
    item.review?.verdict !== 'upheld' || item.review.of !== reviewedText(item)
  );
}

/** How many review rounds this check has had. */
export function roundsUsed({ asOf, rounds = [] }) {
  return rounds.filter((round) => round.asOf === asOf).length;
}

/** The JSON block a reviewer's report ends with. */
export function parseReport(report) {
  const block = [...report.matchAll(/```json\n([\s\S]*?)\n```/g)].at(-1);
  if (!block) throw new Error('The report has no JSON block.');
  return JSON.parse(block[1]);
}

/**
 * Adds a reviewer's verdicts to the items that needed one, or says which are
 * missing. The others keep the review they have.
 */
export function applyReview({ findings: file, review }) {
  const errors = [];
  const withVerdicts = (items, verdicts, key) =>
    items.map((item) => {
      if (!needsReview(item)) return item;
      const found = verdicts.filter((entry) => entry[key] === item[key]);
      const [entry] = found;
      if (
        found.length !== 1 ||
        !VERDICTS.includes(entry.verdict) ||
        !isText(entry.reason)
      ) {
        errors.push(`${item[key]}: needs one verdict, with a reason.`);
        return item;
      }
      return {
        ...item,
        // Every round is kept, so a verdict can be weighed against the decision
        ...(item.review && {
          earlierReviews: [...(item.earlierReviews ?? []), item.review],
        }),
        review: {
          verdict: entry.verdict,
          reason: entry.reason,
          of: reviewedText(item),
        },
      };
    });
  const findings = {
    ...file,
    findings: withVerdicts(file.findings, review.findings, 'id'),
    unchanged: withVerdicts(file.unchanged, review.unchanged, 'claim'),
    missed: review.missed,
    rounds: [...(file.rounds ?? []), { asOf: file.asOf }],
  };
  return { errors, findings };
}

/**
 * What a cold reviewer judges: only the items that need a review, with no
 * verdicts and no decisions.
 */
export function coldFindings({ findings, unchanged }) {
  return {
    findings: findings
      .filter(needsReview)
      .map(({ change, changedOn, claims, id, significance, sources }) => ({
        id,
        claims,
        change,
        changedOn,
        significance,
        sources,
      })),
    unchanged: unchanged
      .filter(needsReview)
      .map(({ claim, reason, sources = [] }) => ({ claim, reason, sources })),
  };
}

/** Every source in a findings file, with the finding or claim it's for. */
export function allSources({ findings, unchanged }) {
  return [...findings, ...unchanged].flatMap(({ claim, id, sources = [] }) =>
    sources.map((source) => ({ ...source, for: id ?? claim })),
  );
}

/** One source, in words. */
export function describeSource({ compat, quote, support, url }) {
  if (compat === undefined) return `“${quote}” (${url})`;
  if (support === null) return `MDN’s compat data has no ${compat}.`;
  const versions = Object.entries(support).map((entry) => entry.join(' '));
  return `MDN’s compat data: ${compat} in ${versions.join(', ')}.`;
}
