import { BrandMark } from '@portfolio-patterns/BrandMark';
import { Materials } from '@portfolio-patterns/Materials';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import { Heading, Typography } from '@dy/react';

import styles from './AboutIntro.module.css';
import type { AboutIntroProps } from './AboutIntro.types';

/**
 * About's content band: the intro, the bio and Materials, over the BrandMark.
 * Like the Hero, it isn't a Section, so it has no `h2` header of its own.
 * Materials sits beside the main column on wide containers and below the bio
 * on narrow ones, in one DOM order (about D8, D9).
 */
export const AboutIntro = function AboutIntro({ about }: AboutIntroProps) {
  return (
    <div className={cx('full-bleed', styles['about-intro'])}>
      <div aria-hidden="true" className={styles.mark}>
        <BrandMark />
      </div>
      <div className={styles.frame}>
        <div className={styles.layout}>
          <div className={cx('stack', styles.main)}>
            <div className={cx('stack', styles.intro)}>
              <Typography
                casing="uppercase"
                intent="brand"
                size="s"
                weight="strong"
              >
                {about.eyebrow}
              </Typography>
              <Heading as="h1" intent="strong" size="l">
                {about.title}
              </Heading>
              <span aria-hidden="true" className={styles.accent} />
            </div>
            {/* Display/s, which no Typography size offers yet: the second exception to home-shell D1 (about D11) */}
            <p className={styles.lede}>{about.lede}</p>
            <Prose paragraphs={about.bio} />
          </div>
          <div className={styles.aside}>
            <Materials materials={about.materials} />
          </div>
        </div>
      </div>
    </div>
  );
};
