import { hero, sections } from '@portfolio-content/home';
import { ArticleCard } from '@portfolio-patterns/ArticleCard';
import { CaseStudyCard } from '@portfolio-patterns/CaseStudyCard';
import { ContactRoute } from '@portfolio-patterns/ContactRoute';
import { Hero } from '@portfolio-patterns/Hero';
import { ItemList } from '@portfolio-patterns/ItemList';
import { LogoWall } from '@portfolio-patterns/LogoWall';
import { PluginCard } from '@portfolio-patterns/PluginCard';
import { Section } from '@portfolio-patterns/Section';
import { ServiceList } from '@portfolio-patterns/ServiceList';
import { SpeakingContent } from '@portfolio-patterns/SpeakingContent';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (home-sections D9)
  alternates: { types: { 'text/markdown': '/index.md' } },
};

/**
 * Home: the Hero, then one Section per entry of `sections`, each wrapping its
 * own content, so every section's content is typed (home-sections, The page).
 */
export default function Home() {
  const {
    'good-company': goodCompany,
    'latest-writing': latestWriting,
    'lets-work-together': letsWorkTogether,
    'open-source': openSource,
    'selected-work': selectedWork,
    services,
    speaking,
  } = sections;

  return (
    <>
      <Hero hero={hero} />
      <Section {...goodCompany}>
        <LogoWall logos={goodCompany.logos} />
      </Section>
      <Section {...services}>
        <ServiceList services={services.services} />
      </Section>
      <Section {...selectedWork}>
        <ItemList minItemSize="wide">
          {selectedWork.caseStudies.map((caseStudy) => (
            <li key={caseStudy.href}>
              <CaseStudyCard caseStudy={caseStudy} />
            </li>
          ))}
        </ItemList>
      </Section>
      <Section {...speaking}>
        <SpeakingContent
          recent={speaking.recent}
          recentAction={speaking.recentAction}
          stagePhoto={speaking.stagePhoto}
          upcoming={speaking.upcoming}
        />
      </Section>
      <Section {...openSource}>
        <ItemList minItemSize="wide">
          {openSource.plugins.map((plugin) => (
            <li key={plugin.href}>
              <PluginCard plugin={plugin} />
            </li>
          ))}
        </ItemList>
      </Section>
      <Section {...latestWriting}>
        <ItemList minItemSize="medium">
          {latestWriting.articles.map((article) => (
            <li key={article.href}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ItemList>
      </Section>
      <Section {...letsWorkTogether}>
        <ItemList minItemSize="medium">
          {letsWorkTogether.routes.map((route) => (
            <li key={route.title}>
              <ContactRoute route={route} />
            </li>
          ))}
        </ItemList>
      </Section>
    </>
  );
}
