import { speaking } from '@portfolio-content/speaking';

import { eventRow, ticketBlocks } from './events';
import { heading } from './heading';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { prose } from './prose';
import { sectionBlocks } from './sectionBlocks';

/**
 * Renders Speaking's Markdown twin from the same content as the page: the
 * intro, the pitch, the stats and the invite, the topics, then the upcoming
 * talks and each year of past events, with the page's heading outline
 * (speaking D7, D17).
 *
 * @returns The Markdown document.
 */
export function renderSpeaking(): string {
  const { intro, invite, pastEvents, stats, topics, upcoming } = speaking;

  const blocks = [
    heading({ level: 1, text: intro.title }),
    paragraph({ text: intro.eyebrow }),
    paragraph({ text: intro.lede }),
    ...intro.pitch.map((pitchParagraph) =>
      prose({ paragraph: pitchParagraph }),
    ),
    list({
      items: stats.map(({ label, value }) =>
        paragraph({ text: `${String(value)} ${label}` }),
      ),
    }),
    // The call to action under the intro, as a list of links like the Hero's actions (D20)
    linkList({ links: [invite] }),

    heading({ level: 2, text: topics.title }),
    paragraph({ text: topics.description }),
    ...topics.topics.flatMap((topic) => [
      heading({ level: 3, text: topic.title }),
      paragraph({ text: topic.description }),
    ]),

    // Left out with nothing upcoming, as the page leaves out its Section (D13)
    ...(upcoming.appearances.length === 0
      ? []
      : sectionBlocks({
          content: upcoming.appearances.flatMap((appearance) =>
            ticketBlocks({ upcoming: appearance }),
          ),
          section: upcoming,
        })),

    ...sectionBlocks({
      content: pastEvents.years.flatMap(({ appearances, year }) => [
        heading({ level: 3, text: String(year) }),
        list({ items: appearances.map((recent) => eventRow({ recent })) }),
      ]),
      section: pastEvents,
    }),
  ];

  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}
