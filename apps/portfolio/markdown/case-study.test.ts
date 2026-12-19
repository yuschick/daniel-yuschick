import {
  caseStudies,
  caseStudyPage,
  type CaseStudyEntry,
  getCaseStudy,
  getOtherCaseStudies,
  statText,
} from '@portfolio-content/case-studies';
import { labels } from '@portfolio-content/home';
import { describe, expect, it } from 'vitest';

import { renderCaseStudy } from './case-study';
import { escapeMarkdown } from './escapeMarkdown';
import { link } from './link';

/** The document's blocks, trimmed so the last one compares too. */
function blocksOf(caseStudy: CaseStudyEntry): string[] {
  return renderCaseStudy({ caseStudy })
    .split('\n\n')
    .map((block) => block.trim());
}

const image = { height: 100, src: '/_next/static/media/a.png', width: 200 };

describe('renderCaseStudy', () => {
  it.each(caseStudies)(
    'mirrors the page outline for $slug (case-study D7)',
    (caseStudy) => {
      const { approach, atAGlance, challenge, more, outcomes, role } =
        caseStudyPage;

      expect(
        blocksOf(caseStudy).filter((block) => block.startsWith('#')),
      ).toEqual([
        `# ${escapeMarkdown(caseStudy.organization)}`,
        `## ${role.title}`,
        `## ${challenge.title}`,
        `## ${approach.title}`,
        `## ${atAGlance.title}`,
        ...(caseStudy.page.results === undefined
          ? []
          : [`## ${outcomes.title}`]),
        `## ${more.title}`,
        ...getOtherCaseStudies({ slug: caseStudy.slug }).map(
          ({ organization }) => `### ${escapeMarkdown(organization)}`,
        ),
      ]);
    },
  );

  it.each(caseStudies)(
    "holds $slug's copy and its links, absolute",
    (caseStudy) => {
      const blocks = blocksOf(caseStudy);
      const { page, role, slug } = caseStudy;
      const bullets = (points: string[]) =>
        points.map((point) => `- ${escapeMarkdown(point)}`).join('\n');

      expect(blocks).toContain(escapeMarkdown(page.lede));
      expect(blocks).toContain(escapeMarkdown(role));
      expect(blocks).toContain(bullets(caseStudy.keyPoints));
      expect(blocks).toContain(bullets(page.roleDetail.responsibilities));
      expect(blocks).toContain(`- ${link({ href: '/work', label: 'Work' })}`);

      if (page.results !== undefined) {
        expect(blocks).toContain(bullets(page.results.stats.map(statText)));
      }

      for (const { href } of getOtherCaseStudies({ slug })) {
        expect(blocks).toContain(
          `- [${labels.readCaseStudy}](https://danielyuschick.com${href})`,
        );
      }
    },
  );

  it('holds the images only when there are some (case-study D5)', () => {
    const posti: CaseStudyEntry = getCaseStudy({ slug: 'posti' });
    const page = { ...posti.page, figures: undefined, hero: undefined };

    expect(renderCaseStudy({ caseStudy: { ...posti, page } })).not.toContain(
      '![',
    );

    const blocks = blocksOf({
      ...posti,
      page: {
        ...page,
        figures: [{ alt: 'A release', src: image }],
        hero: {
          alt: 'A platform',
          caption: 'The platform',
          // A twin can't switch themes, so it links the dark version
          src: { dark: image, light: { ...image, src: '/light.png' } },
        },
      },
    });

    expect(blocks).toContain(
      '![A platform](https://danielyuschick.com/_next/static/media/a.png)',
    );
    expect(blocks).toContain('The platform');
    expect(blocks).toContain(
      '![A release](https://danielyuschick.com/_next/static/media/a.png)',
    );
  });
});
