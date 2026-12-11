import { Link, linkIcon } from '@portfolio-patterns/Link';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import styles from './WorkIntro.module.css';
import type { WorkIntroProps } from './WorkIntro.types';

/**
 * Work's first band: the intro, its two paragraphs and one call to action,
 * in a column at the reading measure, at the content column's start (work
 * D4, D9). Like SpeakingIntro, it isn't a Section.
 */
export const WorkIntro = function WorkIntro({ intro }: WorkIntroProps) {
  const { body, cta } = intro;

  return (
    <div className={cx('full-bleed', styles['work-intro'])}>
      <div className={styles.frame}>
        <div className={cx('stack', styles.column)}>
          <PageIntro intro={intro} />
          <Prose paragraphs={body} />
          {/* Its own width at the measure, the column's full width below it (D9) */}
          <div className={styles.cta}>
            <Anchor
              as={Link}
              href={cta.href}
              iconTrailing={linkIcon({ href: cta.href, icon: ArrowRightIcon })}
              intent="brand"
              size="l"
              variant="filled"
            >
              {cta.label}
            </Anchor>
          </div>
        </div>
      </div>
    </div>
  );
};
