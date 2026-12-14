import type { ArticleInline, ArticleText } from '@portfolio-content/articles';

export interface KeyedInline {
  inline: ArticleInline;
  /** The run's kind and where its text starts, which no two runs share. */
  key: string;
}

export interface KeyInlinesOptions {
  text: ArticleText;
}

/**
 * Gives each run of text a React key from its content, not its array index.
 *
 * @returns The runs, in order, each with its key.
 */
export function keyInlines({ text }: KeyInlinesOptions): KeyedInline[] {
  let offset = 0;

  return text.map((inline) => {
    const key = `${inline.kind}:${String(offset)}`;

    offset += inline.kind === 'link' ? inline.label.length : inline.text.length;

    return { inline, key };
  });
}
