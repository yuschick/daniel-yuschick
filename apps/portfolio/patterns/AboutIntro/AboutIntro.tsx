import { Materials } from '@portfolio-patterns/Materials';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import styles from './AboutIntro.module.css';
import type { AboutIntroProps } from './AboutIntro.types';

/**
 * About's content band: the intro, the bio and Materials, inside PageMain,
 * which paints the BrandMark behind it (speaking D8). Like the Hero, it isn't
 * a Section, so it has no `h2` header of its own. Materials sits beside the
 * main column on wide containers and below the bio on narrow ones, in one DOM
 * order (about D8, D9).
 */
export const AboutIntro = function AboutIntro({ about }: AboutIntroProps) {
  return (
    <div className={cx('full-bleed', styles['about-intro'])}>
      <div className={styles.frame}>
        <div className={styles.layout}>
          <div className={cx('stack', styles.main)}>
            <PageIntro intro={about} />
            <Prose paragraphs={about.bio} />
          </div>
          <PageAside
            description={about.materials.description}
            id={about.materials.id}
            isSticky
            size="s"
            title={about.materials.title}
          >
            <Materials items={about.materials.items} />
          </PageAside>
        </div>
      </div>
    </div>
  );
};
