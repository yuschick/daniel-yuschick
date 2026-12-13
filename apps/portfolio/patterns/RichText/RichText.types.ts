import type { ArticleText } from '@portfolio-content/articles';

export interface RichTextProps {
  /** The runs of text, which carry their own spaces. */
  text: ArticleText;
}
