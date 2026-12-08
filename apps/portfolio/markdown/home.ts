import type { AppearanceWithTalk } from '@portfolio-content/events';
import { hero, type HomeSection, sections } from '@portfolio-content/home';
import { formatDate } from '@portfolio-utils/formatDate';

import { heading } from './heading';
import { image } from './image';
import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';

/**
 * The patterns' fixed link texts. D1 puts them in `content/home.ts`, which
 * doesn't hold them yet, so the twin keeps them here in one place.
 * TODO: read them from `content/home.ts` once it holds them (home-sections D1).
 */
const LABELS = {
  eventSite: 'Event site',
  getTickets: 'Get tickets',
  readArticle: 'Read article',
  readCaseStudy: 'Read the case study',
  recently: 'Recently',
  slides: 'Slides',
  video: 'Video',
  viewOnGitHub: 'View on GitHub',
} satisfies Record<string, string>;

/** One link that may not exist yet, such as an appearance's slides. */
interface OptionalLink {
  href?: string;
  label: string;
}

interface LinkListOptions {
  links: OptionalLink[];
}

/** A list of links, leaving out any without an href. */
function linkList({ links }: LinkListOptions): string {
  return list({
    items: links.flatMap(({ href, label }) =>
      href === undefined ? [] : [link({ href, label })],
    ),
  });
}

interface SectionBlocksOptions {
  /** The section's content, after its header. */
  content: string[];
  section: HomeSection;
}

/** A section's `##`, description and action, then its content. */
function sectionBlocks({ content, section }: SectionBlocksOptions): string[] {
  return [
    heading({ level: 2, text: section.title }),
    ...(section.description === undefined
      ? []
      : [paragraph({ text: section.description })]),
    ...(section.action === undefined ? [] : [link(section.action)]),
    ...content,
  ];
}

interface TicketBlocksOptions {
  upcoming: AppearanceWithTalk;
}

/** The next talk: its title, event line, date, summary and links. */
function ticketBlocks({ upcoming }: TicketBlocksOptions): string[] {
  const { appearance, talk } = upcoming;

  return [
    heading({ level: 3, text: talk.title }),
    paragraph({
      text: `${appearance.event.name} · ${appearance.event.location} · ${appearance.format}`,
    }),
    paragraph({ text: formatDate({ iso: appearance.date, style: 'medium' }) }),
    ...(talk.summary === undefined ? [] : [paragraph({ text: talk.summary })]),
    linkList({
      links: [
        { href: appearance.ticketsHref, label: LABELS.getTickets },
        { href: appearance.event.href, label: LABELS.eventSite },
      ],
    }),
  ];
}

interface RecentRowOptions {
  recent: AppearanceWithTalk;
}

/** One "Recently" row: `event (date · location): title`, then its links. */
function recentRow({ recent }: RecentRowOptions): string {
  const { appearance, talk } = recent;
  const date = formatDate({ iso: appearance.date, style: 'medium' });
  const links = linkList({
    links: [
      { href: appearance.slidesHref, label: LABELS.slides },
      { href: appearance.videoHref, label: LABELS.video },
    ],
  });
  const text = paragraph({
    text: `${appearance.event.name} (${date} · ${appearance.event.location}): ${talk.title}`,
  });

  return links === '' ? text : `${text}\n${links}`;
}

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
        heading({ level: 3, text: caseStudy.organisation }),
        paragraph({ text: caseStudy.role }),
        paragraph({ text: caseStudy.summary }),
        paragraph({ text: caseStudy.outcomes }),
        linkList({
          links: [{ href: caseStudy.href, label: LABELS.readCaseStudy }],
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
        heading({ level: 3, text: LABELS.recently }),
        link(speaking.recentAction),
        list({
          items: speaking.recent.map((recent) => recentRow({ recent })),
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
          links: [{ href: plugin.href, label: LABELS.viewOnGitHub }],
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
            { href: article.href, label: LABELS.readArticle },
            {
              href: article.publicationHref,
              label: `Read on ${article.publication}`,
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
