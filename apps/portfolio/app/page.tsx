import type { Metadata } from 'next';

import { hero, sections } from '../content/home';
import {
  ArticleCard,
  CaseStudyCard,
  ContactRoute,
  Hero,
  ItemList,
  LogoWall,
  PluginCard,
  Section,
  ServiceItem,
  SpeakingContent,
} from '../patterns';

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
        <ItemList minItemSize="narrow" space="2xl">
          {services.services.map((service) => (
            <li key={service.title}>
              <ServiceItem {...service} />
            </li>
          ))}
        </ItemList>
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
