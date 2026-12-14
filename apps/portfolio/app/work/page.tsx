import { work } from '@portfolio-content/work';
import { CaseStudyList } from '@portfolio-patterns/CaseStudyList';
import { ItemList } from '@portfolio-patterns/ItemList';
import { PageMain } from '@portfolio-patterns/PageMain';
import { PluginCard } from '@portfolio-patterns/PluginCard';
import { Section } from '@portfolio-patterns/Section';
import { WorkIntro } from '@portfolio-patterns/WorkIntro';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'work' });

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
        <CaseStudyList caseStudies={caseStudies} />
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
