import { hero, labels, sections } from '@portfolio-content/home';
import { outcomesLine } from '@portfolio-patterns/CaseStudyCard/outcomesLine';
import { formatDate } from '@portfolio-utils/formatDate';

import { eventRow, ticketBlocks } from './events';
import { heading } from './heading';
import { image } from './image';
import { link } from './link';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { sectionBlocks } from './sectionBlocks';

/**
 * Renders Home's Markdown twin from the same content as the page: the Hero,
 * then each Section in page order, with the page's heading outline
 * (home-sections D4, D9).
 *
 * @returns The Markdown document.
 */
export function renderHome(): string {
  const {
    'good-company': goodCompany,
    'latest-writing': latestWriting,
    'lets-work-together': letsWorkTogether,
    'open-source': openSource,
    'selected-work': selectedWork,
    services,
    speaking,
  } = sections;

  const blocks = [
    heading({ level: 1, text: hero.name }),
    paragraph({ text: hero.eyebrow }),
    paragraph({ text: hero.availability }),
    paragraph({ text: hero.lede }),
    linkList({ links: hero.actions }),
    image({ alt: hero.headshot.alt, src: hero.headshot.src.src }),

    ...sectionBlocks({
      content: [
        list({
          items: goodCompany.logos.map(({ name }) => paragraph({ text: name })),
        }),
      ],
      section: goodCompany,
    }),

    ...sectionBlocks({
      content: services.services.flatMap((service) => [
        heading({ level: 3, text: service.title }),
        paragraph({ text: service.description }),
      ]),
      section: services,
    }),

    ...sectionBlocks({
      content: selectedWork.caseStudies.flatMap((caseStudy) => [
        heading({ level: 3, text: caseStudy.organization }),
        paragraph({ text: caseStudy.role }),
        paragraph({ text: caseStudy.summary }),
        paragraph({ text: outcomesLine({ outcomes: caseStudy.outcomes }) }),
        linkList({
          links: [{ href: caseStudy.href, label: labels.readCaseStudy }],
        }),
      ]),
      section: selectedWork,
    }),

    ...sectionBlocks({
      content: [
        ...(speaking.upcoming === undefined
          ? []
          : ticketBlocks({ upcoming: speaking.upcoming })),
        image({
          alt: speaking.stagePhoto.alt,
          src: speaking.stagePhoto.src.src,
        }),
        heading({ level: 3, text: labels.recently }),
        link(speaking.recentAction),
        list({
          items: speaking.recent.map((recent) => eventRow({ recent })),
        }),
      ],
      section: speaking,
    }),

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

    ...sectionBlocks({
      content: latestWriting.articles.flatMap((article) => [
        heading({ level: 3, text: article.title }),
        paragraph({
          text: `${article.publication} · ${formatDate({ iso: article.date, style: 'numeric' })}`,
        }),
        paragraph({ text: article.summary }),
        linkList({
          links: [
            { href: article.href, label: labels.readArticle },
            {
              href: article.publicationHref,
              label: `${labels.readOn} ${article.publication}`,
            },
          ],
        }),
      ]),
      section: latestWriting,
    }),

    ...sectionBlocks({
      content: letsWorkTogether.routes.flatMap((route) => [
        heading({ level: 3, text: route.title }),
        paragraph({ text: route.description }),
        linkList({ links: route.actions }),
      ]),
      section: letsWorkTogether,
    }),
  ];

  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}
