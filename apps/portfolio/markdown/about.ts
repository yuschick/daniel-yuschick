import { about } from '@portfolio-content/about';

import { heading } from './heading';
import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';
import { prose } from './prose';

/**
 * Renders About's Markdown twin from the same content as the page: the title,
 * the eyebrow and the lede, the bio, then Materials, with the page's heading
 * outline (about D12). A download keeps its visible label, which names its
 * format and size.
 *
 * @returns The Markdown document.
 */
export function renderAbout(): string {
  const { materials } = about;

  const blocks = [
    heading({ level: 1, text: about.title }),
    paragraph({ text: about.eyebrow }),
    paragraph({ text: about.lede }),
    ...about.bio.map((bioParagraph) => prose({ paragraph: bioParagraph })),
    heading({ level: 2, text: materials.title }),
    paragraph({ text: materials.description }),
    list({ items: materials.items.map((item) => link(item)) }),
  ];

  return `${blocks.join('\n\n')}\n`;
}
