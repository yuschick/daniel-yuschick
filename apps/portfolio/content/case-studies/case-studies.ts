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
 * One case study, with its page's `href`, which comes from its slug alone.
 *
 * @returns The case study.
 */
export function getCaseStudy({ slug }: GetCaseStudyOptions): CaseStudyEntry {
  return {
    ...caseStudiesBySlug[slug],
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

/** Every case study, in Work's order. */
export const caseStudies: CaseStudyEntry[] = getCaseStudies({
  slugs: CASE_STUDY_SLUGS,
});
