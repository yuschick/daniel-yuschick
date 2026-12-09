import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { Prose } from '@portfolio-patterns/Prose';
import { SectionHeader } from '@portfolio-patterns/SectionHeader';
import { ServiceItem } from '@portfolio-patterns/ServiceItem';
import { SpeakingStats } from '@portfolio-patterns/SpeakingStats';
import { cx } from '@portfolio-utils/cx';

import styles from './SpeakingIntro.module.css';
import type { SpeakingIntroProps } from './SpeakingIntro.types';

/**
 * Speaking's first band: the intro, the pitch and the stats beside "What I
 * talk about". Like AboutIntro, it isn't a Section. The topics sit beside the
 * main column on wide containers and below the stats on narrow ones, in one
 * DOM order (speaking D10, A11Y-06).
 */
export const SpeakingIntro = function SpeakingIntro({
  intro,
  stats,
  topics,
}: SpeakingIntroProps) {
  return (
    <div className={cx('full-bleed', styles['speaking-intro'])}>
      <div className={styles.frame}>
        <div className={styles.layout}>
          <div className={cx('stack', styles.main)}>
            <div className={cx('stack', styles.intro)}>
              <PageIntro intro={intro} />
              <Prose paragraphs={intro.pitch} />
            </div>
            <div className={styles.stats}>
              <SpeakingStats stats={stats} />
            </div>
          </div>
          <PageAside size="m">
            {/* A region named by its h2, as About's Materials is (speaking D7, D16) */}
            <section
              aria-labelledby={topics.id}
              className={cx('stack', styles.topics)}
            >
              <SectionHeader
                description={topics.description}
                id={topics.id}
                title={topics.title}
              />
              <ul className={cx('stack', styles['topic-list'])} role="list">
                {topics.topics.map((topic) => (
                  <li key={topic.title}>
                    <ServiceItem {...topic} />
                  </li>
                ))}
              </ul>
            </section>
          </PageAside>
        </div>
      </div>
    </div>
  );
};
