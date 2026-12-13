import type { ArticleText } from '@portfolio-content/articles';

import { code } from './code';
import { escapeMarkdown } from './escapeMarkdown';
import { prose } from './prose';

export interface RichTextOptions {
  text: ArticleText;
}

/**
 * Renders an article's running text from the runs RichText walks, so the twin
 * can't hold anything the page doesn't (article D25).
 *
 * @returns The text, as one block.
 */
export function richText({ text }: RichTextOptions): string {
  return text
    .map((inline) => {
      switch (inline.kind) {
        case 'code':
          return code({ text: inline.text });
        case 'strong':
          return `**${escapeMarkdown(inline.text)}**`;
        default:
          return prose({ paragraph: [inline] });
      }
    })
    .join('');
}
