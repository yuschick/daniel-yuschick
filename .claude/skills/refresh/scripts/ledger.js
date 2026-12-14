import { blockText } from './article.js';
import { compatEntry } from './compat.js';
import { isSource } from './sources.js';

export const CLAIM_KINDS = ['support', 'api', 'behavior', 'standard', 'link'];
export const SIGNIFICANCE = ['significant', 'minor'];
export const VERDICTS = ['upheld', 'refuted', 'uncertain'];
export const DECISIONS = ['accepted', 'edited', 'rejected'];

const DATE = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;
const isText = (value) => typeof value === 'string' && value.trim().length > 0;

/** The text a claim quotes: a block of the body, or a field around it. */
function placeText(article, block) {
  if (block === 'summary') return article.summary;
  if (block === 'keyPoints') return article.keyPoints?.join('\n');
  const source = article.body[block];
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
  for (const { claim, reason } of file.unchanged) {
    if (!isText(reason)) errors.push(`${claim}: unchanged, with no reason.`);
  }
  for (const finding of file.findings) {
    const { change, changedOn, claims, decision, id, review } = finding;
    if (claims.length === 0) errors.push(`${id}: about no claim.`);
    if (!isText(change)) errors.push(`${id}: doesn’t say what changed.`);
    if (changedOn !== null && !DATE.test(changedOn)) {
      errors.push(
        `${id}: changedOn is a date, or null when no source gives one.`,
      );
    }
    if (!SIGNIFICANCE.includes(finding.significance)) {
      errors.push(`${id}: unknown significance.`);
    }
    if (finding.sources.length === 0) errors.push(`${id}: has no source.`);
    for (const { quote, url } of finding.sources) {
      if (!isSource(url)) errors.push(`${id}: ${url} isn’t an allowed source.`);
      if (!isText(quote)) errors.push(`${id}: ${url} has no quote.`);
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

/** Adds a reviewer's verdicts to the findings, or says which are missing. */
export function applyReview({ findings: file, review }) {
  const errors = [];
  const withVerdicts = (items, verdicts, key) =>
    items.map((item) => {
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
        review: { verdict: entry.verdict, reason: entry.reason },
      };
    });
  const findings = {
    ...file,
    findings: withVerdicts(file.findings, review.findings, 'id'),
    unchanged: withVerdicts(file.unchanged, review.unchanged, 'claim'),
    missed: review.missed,
  };
  return { errors, findings };
}
