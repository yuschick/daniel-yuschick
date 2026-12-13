import type { ArticleContent, ArticleTag } from './article.types';

/** How a tag reads on its own, and inside a sentence. */
interface TagText {
  inSentence: string;
  label: string;
}

/** Every tag's text, in the order every list of them uses. */
const TAG_TEXT = {
  accessibility: { inSentence: 'accessibility', label: 'Accessibility' },
  css: { inSentence: 'CSS', label: 'CSS' },
  'design-systems': { inSentence: 'design systems', label: 'Design systems' },
  html: { inSentence: 'HTML', label: 'HTML' },
  react: { inSentence: 'React', label: 'React' },
} satisfies Record<ArticleTag, TagText>;

// `Object.keys` widens to `string[]`; `satisfies` above makes every key a tag
const ALL_TAGS = Object.keys(TAG_TEXT) as ArticleTag[];

export interface TagLabelsOptions {
  tags: readonly ArticleTag[];
}

/**
 * The tags' texts in their fixed order, whatever order a file lists them in.
 *
 * @returns Such as `['Accessibility', 'CSS']`.
 */
export function tagLabels({ tags }: TagLabelsOptions): string[] {
  return ALL_TAGS.filter((tag) => tags.includes(tag)).map(
    (tag) => TAG_TEXT[tag].label,
  );
}

export interface DescribeArticlesOptions {
  articles: readonly Pick<ArticleContent, 'tags'>[];
}

/**
 * Counts articles and names each tag they use once, so the line can't go
 * stale when an article is added (writing D18).
 *
 * @returns Such as "12 articles on accessibility, CSS and HTML".
 */
export function describeArticles({
  articles,
}: DescribeArticlesOptions): string {
  const used = ALL_TAGS.filter((tag) =>
    articles.some(({ tags }) => tags.includes(tag)),
  ).map((tag) => TAG_TEXT[tag].inSentence);
  const last = used.at(-1) ?? '';
  const topics =
    used.length > 1 ? `${used.slice(0, -1).join(', ')} and ${last}` : last;

  return `${String(articles.length)} ${articles.length === 1 ? 'article' : 'articles'} on ${topics}`;
}
