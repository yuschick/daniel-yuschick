import { createHash } from 'node:crypto';

import { compatSummary } from './compat.js';
import { allSources } from './ledger.js';
import { fetchPage, readable } from './sources.js';

/** How long an article goes without a full check, whatever its sources do. */
export const FULL_CHECK_DAYS = 180;

const DAY = 24 * 60 * 60 * 1000;

export const hash = (value) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);

/** A page's main text, without the menus around it. */
export function mainText(html) {
  return readable(html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? html);
}

/**
 * The part of a feature's support that can make an article wrong. A release
 * going from current to retired isn't part of it, or every browser release
 * would look like a change.
 */
export function supportState(key) {
  const summary = compatSummary(key);
  if (!summary) return null;
  const { browsers, isEverywhere, status } = summary;
  return {
    browsers: Object.entries(browsers).map(([browser, support]) => [
      browser,
      support && [support.version, support.partial],
    ]),
    isEverywhere,
    status,
  };
}

/**
 * What an article's findings rest on: its text, its features' support and the
 * pages it cites, each as a hash.
 */
export async function takeSnapshot({
  article,
  checkedAt,
  findings,
  ledger,
  load = fetchPage,
}) {
  const sources = allSources(findings);
  const keys = [...ledger.claims, ...sources].flatMap(
    ({ compat }) => compat ?? [],
  );
  const urls = new Set(sources.flatMap(({ url }) => url ?? []));
  const pages = {};
  for (const url of urls) {
    try {
      pages[url] = hash(mainText(await load(url)));
    } catch (error) {
      pages[url] = `unreadable: ${error.message}`;
    }
  }
  return {
    checkedAt,
    article: hash(article),
    compat: Object.fromEntries(
      [...new Set(keys)].map((key) => [key, hash(supportState(key))]),
    ),
    pages,
  };
}

/** @returns {string[]} Why an article needs a full check, or nothing. */
export function reasonsToCheck({ after, before, now }) {
  if (!before) return ['It has never been checked.'];
  const days = Math.floor(
    (Date.parse(now) - Date.parse(before.checkedAt)) / DAY,
  );
  const changed = (field) =>
    Object.keys(after[field]).filter(
      (key) => after[field][key] !== before[field][key],
    );
  return [
    ...(days >= FULL_CHECK_DAYS
      ? [`Its last full check was ${days} days ago.`]
      : []),
    ...(after.article === before.article ? [] : ['Its text changed.']),
    ...changed('compat').map((key) => `The support data changed: ${key}`),
    ...changed('pages').map((url) => `The page changed: ${url}`),
  ];
}
