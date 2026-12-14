import type { ArticleUpdate } from './article.types';

export interface GetLatestUpdateOptions {
  updates?: ArticleUpdate[];
}

/**
 * The article's newest update, which its Callout shows (article D27).
 *
 * @returns The update, or none for an article never updated.
 */
export function getLatestUpdate({
  updates = [],
}: GetLatestUpdateOptions): ArticleUpdate | undefined {
  // ISO dates sort as text, so this holds however the history is ordered
  return updates.reduce<ArticleUpdate | undefined>(
    (latest, update) =>
      latest === undefined || update.date > latest.date ? update : latest,
    undefined,
  );
}

/**
 * The article's `dateModified`: its newest update's date, so the two can't
 * disagree (article D33).
 *
 * @returns An ISO 8601 date, or none for an article never updated.
 */
export function getDateModified(
  options: GetLatestUpdateOptions,
): string | undefined {
  return getLatestUpdate(options)?.date;
}
