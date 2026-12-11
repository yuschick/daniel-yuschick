import { labels } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { outcomesLine } from '@portfolio-patterns/CaseStudyCard/outcomesLine';

import { heading } from './heading';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { prose } from './prose';
import { sectionBlocks } from './sectionBlocks';

/**
 * Renders Work's Markdown twin from the same content as the page: the intro
 * and its call to action, every case study with all its key points, since a
 * twin has nothing to collapse, then the plugins, with the page's heading
 * outline (work D5, D10).
 *
 * @returns The Markdown document.
 */
export function renderWork(): string {
  const { caseStudies, intro, openSource } = work;

  const blocks = [
    heading({ level: 1, text: intro.title }),
    paragraph({ text: intro.eyebrow }),
    paragraph({ text: intro.lede }),
    ...intro.body.map((bodyParagraph) => prose({ paragraph: bodyParagraph })),
    // The call to action under the intro, as a list of one link, as Speaking's invite (speaking D17)
    linkList({ links: [intro.cta] }),

    ...sectionBlocks({
      content: caseStudies.caseStudies.flatMap((caseStudy) => [
        heading({ level: 3, text: caseStudy.organization }),
        paragraph({ text: caseStudy.role }),
        paragraph({ text: caseStudy.summary }),
        paragraph({ text: outcomesLine({ outcomes: caseStudy.outcomes }) }),
        paragraph({ text: labels.keyPoints }),
        list({
          items: caseStudy.keyPoints.map((point) => paragraph({ text: point })),
        }),
        linkList({
          links: [{ href: caseStudy.href, label: labels.readCaseStudy }],
        }),
      ]),
      section: caseStudies,
    }),

    // In Home's twin's shape (home-sections D9)
    ...sectionBlocks({
      content: openSource.plugins.flatMap((plugin) => [
        heading({ level: 3, text: plugin.name }),
        paragraph({ text: plugin.downloads }),
        paragraph({ text: plugin.description }),
        linkList({
          links: [{ href: plugin.href, label: labels.viewOnGitHub }],
        }),
      ]),
      section: openSource,
    }),
  ];

  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}
