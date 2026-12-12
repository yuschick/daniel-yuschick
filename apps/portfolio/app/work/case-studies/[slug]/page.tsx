import {
  CASE_STUDY_SLUGS,
  caseStudyPage,
  type CaseStudySlug,
  getCaseStudy,
  getOtherCaseStudies,
  moreDescription,
} from '@portfolio-content/case-studies';
import { markdownPages } from '@portfolio-markdown/pages';
import { CaseStudyBody } from '@portfolio-patterns/CaseStudyBody';
import { CaseStudyList } from '@portfolio-patterns/CaseStudyList';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Section } from '@portfolio-patterns/Section';
import { Stats } from '@portfolio-patterns/Stats';
import type { Metadata } from 'next';

/** Any slug without a file is a 404, so `params.slug` is always a known one. */
export const dynamicParams = false;

interface CaseStudyPageProps {
  params: Promise<{ slug: CaseStudySlug }>;
}

/**
 * Lists every case study, so each page is prerendered.
 *
 * @returns One `slug` per case study.
 */
export function generateStaticParams(): { slug: CaseStudySlug }[] {
  return CASE_STUDY_SLUGS.map((slug) => ({ slug }));
}

/**
 * The page's title, its description and its Markdown twin (case-study D2, D10).
 *
 * @returns The page's metadata.
 */
export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { href, summary } = getCaseStudy({ slug });

  return {
    alternates: { types: { 'text/markdown': `${href}.md` } },
    description: summary,
    // The registry's title, so the string has one source
    title: markdownPages[`work/case-studies/${slug}`].title,
  };
}

/**
 * A case study: what it was, what Daniel did and what came of it, then the
 * others (case-study, The page). Its content is its own file's, and the
 * Outcomes band is left out until there's data to show.
 */
export default async function CaseStudy({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const caseStudy = getCaseStudy({ slug });
  const { results } = caseStudy.page;
  const others = getOtherCaseStudies({ slug });

  return (
    <PageMain>
      <CaseStudyBody caseStudy={caseStudy} />
      {results !== undefined && (
        <Section
          {...caseStudyPage.outcomes}
          background="brand"
          description={results.description}
        >
          <Stats isInverse isStretched stats={results.stats} />
        </Section>
      )}
      <Section
        description={moreDescription({ caseStudies: others })}
        id={caseStudyPage.more.id}
        title={caseStudyPage.more.title}
      >
        <CaseStudyList caseStudies={others} />
      </Section>
    </PageMain>
  );
}
