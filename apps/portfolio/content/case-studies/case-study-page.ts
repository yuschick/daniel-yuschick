import type { CaseStudyEntry, CaseStudyStat } from './case-study.types';

/**
 * The words every case study's page shares: its sections' ids and titles and
 * the facts' terms, as typed in Figma. The page and its Markdown twin both
 * read them, and each case study's own copy stays in its file (case-study D1).
 */
export const caseStudyPage = {
  approach: { id: 'the-approach', title: 'The approach' },
  atAGlance: {
    id: 'at-a-glance',
    terms: {
      platforms: 'Platforms',
      teamSize: 'Team size',
      technologies: 'Technologies',
      timeline: 'Timeline',
    },
    title: 'At a glance',
  },
  challenge: { id: 'the-challenge', title: 'The challenge' },
  more: {
    description: 'Other systems I’ve led.',
    /** When this portfolio is one of them. */
    descriptionWithPortfolio:
      'Other systems I’ve led, and the one you’re reading.',
    id: 'more-case-studies',
    title: 'More case studies',
  },
  outcomes: { id: 'outcomes', title: 'Outcomes' },
  role: { id: 'my-role', title: 'My role' },
} as const;

/**
 * A case study page's title, for its `<title>` and `/llms.txt`.
 *
 * @returns The title, such as "Posti case study".
 */
export function caseStudyTitle({
  organization,
}: Pick<CaseStudyEntry, 'organization'>): string {
  return `${organization} case study`;
}

/**
 * "More case studies"' description, which mentions this site only when its
 * case study is one of them.
 *
 * @returns The description.
 */
export function moreDescription({
  caseStudies,
}: {
  caseStudies: CaseStudyEntry[];
}): string {
  const { description, descriptionWithPortfolio } = caseStudyPage.more;

  return caseStudies.some(({ slug }) => slug === 'portfolio')
    ? descriptionWithPortfolio
    : description;
}

/**
 * A stat as one phrase, as a screen reader hears it on the page.
 *
 * @returns The phrase: "48 On-time sprint releases" or "1 to 3 Platforms".
 */
export function statText({ from, label, value }: CaseStudyStat): string {
  const figure = from === undefined ? value : `${from} to ${String(value)}`;

  return `${String(figure)} ${label}`;
}
