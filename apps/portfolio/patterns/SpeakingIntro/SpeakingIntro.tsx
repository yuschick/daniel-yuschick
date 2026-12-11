import { Link, linkIcon } from '@portfolio-patterns/Link';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { Prose } from '@portfolio-patterns/Prose';
import { ServiceItem } from '@portfolio-patterns/ServiceItem';
import { SpeakingStats } from '@portfolio-patterns/SpeakingStats';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import styles from './SpeakingIntro.module.css';
import type { SpeakingIntroProps } from './SpeakingIntro.types';

/**
 * Speaking's first band: the intro, the pitch, the stats and the invite
 * beside "What I talk about". Like AboutIntro, it isn't a Section. The topics sit beside the
 * main column on wide containers and below the stats on narrow ones, in one
 * DOM order (speaking D10, A11Y-06).
 */
export const SpeakingIntro = function SpeakingIntro({
  intro,
  invite,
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
          </div>
          {/* PageAside renders the region, named by its h2, and its header (speaking D7, D16, D19) */}
          <PageAside
            description={topics.description}
            id={topics.id}
            size="m"
            title={topics.title}
          >
            <ul className={cx('stack', styles['topic-list'])} role="list">
              {topics.topics.map((topic) => (
                <li key={topic.title}>
                  <ServiceItem {...topic} />
                </li>
              ))}
            </ul>
          </PageAside>
        </div>
      </div>
    </div>
  );
};
