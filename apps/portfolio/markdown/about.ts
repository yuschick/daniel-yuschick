import { about } from '@portfolio-content/about';

import { heading } from './heading';
import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';
import { profileList } from './profileList';
import { prose } from './prose';

/**
 * Renders About's Markdown twin from the same content as the page: the title,
 * the eyebrow and the lede, the bio, then Materials and Pronouns and profiles,
 * with the page's heading outline (about D12, D17). A download keeps its visible label, which names its
 * format and size.
 *
 * @returns The Markdown document.
 */
export function renderAbout(): string {
  const { materials, profiles } = about;

  const blocks = [
    heading({ level: 1, text: about.title }),
    paragraph({ text: about.eyebrow }),
    paragraph({ text: about.lede }),
    ...about.bio.map((bioParagraph) => prose({ paragraph: bioParagraph })),
    heading({ level: 2, text: materials.title }),
    paragraph({ text: materials.description }),
    list({ items: materials.items.map((item) => link(item)) }),
    heading({ level: 2, text: profiles.title }),
    paragraph({ text: profiles.description }),
    profileList({ items: profiles.items }),
  ];

  return `${blocks.join('\n\n')}\n`;
}
