import type {
  CaseStudyContent,
  CaseStudyEntry,
  CaseStudySlug,
} from './case-study.types';
import { opPohjola } from './op-pohjola';
import { portfolio } from './portfolio';
import { posti } from './posti';

/**
 * Every case study by its slug. The type makes a slug without a file, or a
 * file without a slug, fail to compile.
 */
const caseStudiesBySlug = {
  'op-pohjola': opPohjola,
  portfolio,
  posti,
} satisfies Record<CaseStudySlug, CaseStudyContent>;

/** The slugs in Work's order (work D3), which is every list's order. */
export const CASE_STUDY_SLUGS = [
  'posti',
  'op-pohjola',
  'portfolio',
] as const satisfies readonly CaseStudySlug[];

export interface GetCaseStudyOptions {
  slug: CaseStudySlug;
}

/**
 * One case study, with its page's `href`, which comes from its slug alone, and
 * its card's `cover`, which is its page's hero.
 *
 * @returns The case study.
 */
export function getCaseStudy({ slug }: GetCaseStudyOptions): CaseStudyEntry {
  const caseStudy: CaseStudyContent = caseStudiesBySlug[slug];

  return {
    ...caseStudy,
    cover: caseStudy.page.hero?.src,
    href: `/work/case-studies/${slug}`,
  };
}

export interface GetCaseStudiesOptions {
  /** The case studies to show, in the order to show them. */
  slugs: readonly CaseStudySlug[];
}

/**
 * Several case studies, such as the ones Home features.
 *
 * @returns The case studies, in the slugs' order.
 */
export function getCaseStudies({
  slugs,
}: GetCaseStudiesOptions): CaseStudyEntry[] {
  return slugs.map((slug) => getCaseStudy({ slug }));
}

export interface GetOtherCaseStudiesOptions {
  /** The most to show, so the section stays one row as the list grows. */
  limit?: number;
  /** The case study being read, which is left out. */
  slug: CaseStudySlug;
}

/**
 * The case studies to read next: the ones after this one in Work's order,
 * going back to the start at the end, up to `limit`. So every page links to
 * a different few, every case study is linked as often as the others, and
 * the result is the same on every build, which keeps the pages static
 * (case-study D9).
 *
 * @returns The other case studies, nearest first.
 */
export function getOtherCaseStudies({
  limit = 2,
  slug,
}: GetOtherCaseStudiesOptions): CaseStudyEntry[] {
  const position = CASE_STUDY_SLUGS.indexOf(slug);

  return getCaseStudies({
    slugs: [
      ...CASE_STUDY_SLUGS.slice(position + 1),
      ...CASE_STUDY_SLUGS.slice(0, position),
    ].slice(0, limit),
  });
}

/** Every case study, in Work's order. */
export const caseStudies: CaseStudyEntry[] = getCaseStudies({
  slugs: CASE_STUDY_SLUGS,
});
