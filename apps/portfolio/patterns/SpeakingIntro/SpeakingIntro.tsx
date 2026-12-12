import { Link, linkIcon } from '@portfolio-patterns/Link';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Prose } from '@portfolio-patterns/Prose';
import { ServiceList } from '@portfolio-patterns/ServiceList';
import { Stats } from '@portfolio-patterns/Stats';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import styles from './SpeakingIntro.module.css';
import type { SpeakingIntroProps } from './SpeakingIntro.types';

/**
 * Speaking's first band in PageLayout: the intro, the pitch, the stats and
 * the invite beside "What I talk about", a region PageAside names by its `h2`
 * (speaking D7, D10, D16, D19).
 */
export const SpeakingIntro = function SpeakingIntro({
  intro,
  invite,
  stats,
  topics,
}: SpeakingIntroProps) {
  return (
    <PageLayout
      aside={
        <PageAside
          description={topics.description}
          id={topics.id}
          size="m"
          title={topics.title}
        >
          <ServiceList services={topics.topics} />
        </PageAside>
      }
      asideSize="m"
      mainSize="prose"
    >
      <PageIntro intro={intro}>
        <Prose paragraphs={intro.pitch} />
      </PageIntro>
      <div className={styles.stats}>
        <Stats stats={stats} />
      </div>
      {/* One call to action under the intro, as Work's (D20) */}
      <div className={styles.invite}>
        <Anchor
          as={Link}
          href={invite.href}
          iconTrailing={linkIcon({
            href: invite.href,
            icon: ArrowRightIcon,
          })}
          intent="brand"
          size="l"
          variant="filled"
        >
          {invite.label}
        </Anchor>
      </div>
    </PageLayout>
  );
};
