import { Materials } from '@portfolio-patterns/Materials';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Profiles } from '@portfolio-patterns/Profiles';
import { Prose } from '@portfolio-patterns/Prose';

import type { AboutIntroProps } from './AboutIntro.types';

/**
 * About's first band in PageLayout: the intro and the bio beside two asides,
 * Materials then Pronouns and profiles (about D8, D9, D17).
 */
export const AboutIntro = function AboutIntro({ about }: AboutIntroProps) {
  return (
    <PageLayout
      aside={
        <>
          <PageAside
            description={about.materials.description}
            id={about.materials.id}
            size="s"
            title={about.materials.title}
          >
            <Materials items={about.materials.items} />
          </PageAside>
          <PageAside
            description={about.profiles.description}
            id={about.profiles.id}
            size="s"
            title={about.profiles.title}
          >
            <Profiles items={about.profiles.items} />
          </PageAside>
        </>
      }
      asideSize="s"
      mainSize="prose"
    >
      <PageIntro intro={about}>
        <Prose paragraphs={about.bio} />
      </PageIntro>
    </PageLayout>
  );
};
