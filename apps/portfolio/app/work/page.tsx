import { labels } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { markdownPages } from '@portfolio-markdown/pages';
import { BulletList } from '@portfolio-patterns/BulletList';
import { CaseStudyCard } from '@portfolio-patterns/CaseStudyCard';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { ItemList } from '@portfolio-patterns/ItemList';
import { PageMain } from '@portfolio-patterns/PageMain';
import { PluginCard } from '@portfolio-patterns/PluginCard';
import { Section } from '@portfolio-patterns/Section';
import { WorkIntro } from '@portfolio-patterns/WorkIntro';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (work D10)
  alternates: { types: { 'text/markdown': '/work.md' } },
  // The registry's title, so the string has one source (work D1)
  title: markdownPages.work.title,
};

/**
 * Work: what Daniel does, the systems he's led with their key points, and his
 * open-source plugins (work, The page).
 */
export default function Work() {
  const {
    caseStudies: { caseStudies, ...caseStudiesSection },
    intro,
    openSource: { plugins, ...openSourceSection },
  } = work;

  return (
    <PageMain>
      <WorkIntro intro={intro} />
      <Section {...caseStudiesSection}>
        <ItemList minItemSize="wide">
          {caseStudies.map(({ keyPoints, ...caseStudy }) => (
            <li key={caseStudy.href}>
              {/* The key points are the card's content, not its data (work D7) */}
              <CaseStudyCard caseStudy={caseStudy}>
                <Disclosure
                  context={caseStudy.organisation}
                  summary={labels.keyPoints}
                >
                  <BulletList items={keyPoints} />
                </Disclosure>
              </CaseStudyCard>
            </li>
          ))}
        </ItemList>
      </Section>
      <Section {...openSourceSection}>
        <ItemList minItemSize="wide">
          {plugins.map((plugin) => (
            <li key={plugin.href}>
              <PluginCard plugin={plugin} />
            </li>
          ))}
        </ItemList>
      </Section>
    </PageMain>
  );
}
