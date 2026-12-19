import {
  caseStudyPage,
  type CaseStudyEntry,
  getOtherCaseStudies,
  moreDescription,
  statText,
} from '@portfolio-content/case-studies';
import { labels } from '@portfolio-content/home';
import { getDefaultImage } from '@portfolio-utils/imageSource';

import { heading } from './heading';
import { image } from './image';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { prose } from './prose';
import { sectionBlocks } from './sectionBlocks';

export interface RenderCaseStudyOptions {
  caseStudy: CaseStudyEntry;
}

type Figure = NonNullable<CaseStudyEntry['page']['hero']>;

/** An image, then its caption when it has one. */
function figureBlocks({ alt, caption, src }: Figure): string[] {
  return [
    image({ alt, src: getDefaultImage(src).src }),
    ...(caption === undefined ? [] : [paragraph({ text: caption })]),
  ];
}

/** A list of plain-text points. */
function pointList(points: string[]): string {
  return list({ items: points.map((point) => paragraph({ text: point })) });
}

/**
 * Renders a case study's Markdown twin from the same file as its page, in the
 * page's order and with its heading outline (case-study D10). The images, the
 * outcomes and their headings appear only when the page shows them.
 *
 * @returns The Markdown document.
 */
export function renderCaseStudy({ caseStudy }: RenderCaseStudyOptions): string {
  const { keyPoints, organization, page, role, slug } = caseStudy;
  const { approach, atAGlance, challenge, figures = [], hero, results } = page;
  const { terms } = caseStudyPage.atAGlance;
  const others = getOtherCaseStudies({ slug });

  const blocks = [
    heading({ level: 1, text: organization }),
    // The breadcrumbs' one link above the page
    linkList({ links: [{ href: '/work', label: 'Work' }] }),
    paragraph({ text: page.lede }),
    paragraph({ text: labels.keyPoints }),
    pointList(keyPoints),
    ...(hero === undefined ? [] : figureBlocks(hero)),

    heading({ level: 2, text: caseStudyPage.role.title }),
    paragraph({ text: role }),
    paragraph({ text: page.roleDetail.intro }),
    pointList(page.roleDetail.responsibilities),

    heading({ level: 2, text: caseStudyPage.challenge.title }),
    ...challenge.map((challengeParagraph) =>
      prose({ paragraph: challengeParagraph }),
    ),

    heading({ level: 2, text: caseStudyPage.approach.title }),
    ...approach.map((approachParagraph) =>
      prose({ paragraph: approachParagraph }),
    ),
    ...figures.flatMap(figureBlocks),

    heading({ level: 2, text: caseStudyPage.atAGlance.title }),
    pointList([
      `${terms.teamSize}: ${atAGlance.teamSize}`,
      `${terms.timeline}: ${atAGlance.timeline}`,
      `${terms.platforms}: ${atAGlance.platforms.join(', ')}`,
      `${terms.technologies}: ${atAGlance.technologies.join(', ')}`,
    ]),

    ...(results === undefined
      ? []
      : sectionBlocks({
          content: [pointList(results.stats.map(statText))],
          section: {
            ...caseStudyPage.outcomes,
            description: results.description,
          },
        })),

    ...sectionBlocks({
      content: others.flatMap((other) => [
        heading({ level: 3, text: other.organization }),
        paragraph({ text: other.role }),
        paragraph({ text: other.summary }),
        linkList({
          links: [{ href: other.href, label: labels.readCaseStudy }],
        }),
      ]),
      section: {
        description: moreDescription({ caseStudies: others }),
        id: caseStudyPage.more.id,
        title: caseStudyPage.more.title,
      },
    }),
  ];

  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}
