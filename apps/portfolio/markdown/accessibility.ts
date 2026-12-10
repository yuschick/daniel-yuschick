import { accessibility } from '@portfolio-content/accessibility';

import { heading } from './heading';
import { paragraph } from './paragraph';
import { prose } from './prose';

/**
 * Renders Accessibility's Markdown twin from the same content as the page:
 * the title, the eyebrow and the lede, then one paragraph per body entry,
 * with links absolute and the `mailto:` as it is (accessibility D9).
 *
 * @returns The Markdown document.
 */
export function renderAccessibility(): string {
  const blocks = [
    heading({ level: 1, text: accessibility.title }),
    paragraph({ text: accessibility.eyebrow }),
    paragraph({ text: accessibility.lede }),
    ...accessibility.body.map((bodyParagraph) =>
      prose({ paragraph: bodyParagraph }),
    ),
  ];

  return `${blocks.join('\n\n')}\n`;
}
