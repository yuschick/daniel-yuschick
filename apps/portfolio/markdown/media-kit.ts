import { mediaKit } from '@portfolio-content/media-kit';
import { HEADSHOT_LABELS } from '@portfolio-patterns/HeadshotCard/labels';
import { formatTextCount } from '@portfolio-utils/countText';

import { heading } from './heading';
import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';

/** A section's `##` and description (media-kit D13). */
function sectionStart({
  description,
  title,
}: {
  description: string;
  title: string;
}): string[] {
  return [heading({ level: 2, text: title }), paragraph({ text: description })];
}

/**
 * Renders the Media kit's Markdown twin from the same content as the page
 * (media-kit D13): the intro, then each section's cards as `###` blocks with
 * their subtitles, alt texts, bios and downloads, links absolute, then the
 * pronouns and profiles as a list. Copy buttons, previews and decoration have
 * no Markdown.
 *
 * @returns The Markdown document.
 */
export function renderMediaKit(): string {
  const { bios, headshots, logoMarks, profiles } = mediaKit;

  const blocks = [
    heading({ level: 1, text: mediaKit.title }),
    paragraph({ text: mediaKit.eyebrow }),
    paragraph({ text: mediaKit.lede }),
    ...sectionStart(headshots),
    ...headshots.items.flatMap((item) => [
      heading({ level: 3, text: item.title }),
      paragraph({ text: item.subtitle }),
      link({ href: item.image.src, label: item.label }),
      `${paragraph({ text: `${HEADSHOT_LABELS.suggestedAlt}:` })} ${paragraph({ text: item.alt })}`,
    ]),
    ...sectionStart(bios),
    ...bios.items.flatMap((item) => [
      heading({ level: 3, text: item.title }),
      paragraph({ text: formatTextCount({ text: item.text }) }),
      paragraph({ text: item.text }),
    ]),
    ...sectionStart(logoMarks),
    ...logoMarks.items.flatMap((item) => [
      heading({ level: 3, text: item.title }),
      link({ href: item.image.src, label: item.label }),
    ]),
    ...sectionStart(profiles),
    list({
      items: profiles.items.map(
        ({ href, term, value }) =>
          `${paragraph({ text: term })}: ${
            href === undefined
              ? paragraph({ text: value })
              : link({ href, label: value })
          }`,
      ),
    }),
  ];

  return `${blocks.join('\n\n')}\n`;
}
