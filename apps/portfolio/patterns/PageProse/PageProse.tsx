import { PageIntro } from '@portfolio-patterns/PageIntro';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import styles from './PageProse.module.css';
import type { PageProseProps } from './PageProse.types';

/**
 * The band of a text page: the intro, then the prose, in one column at the
 * reading measure (accessibility D2, D5). Like AboutIntro, it isn't a
 * Section, so it has no `h2` header of its own.
 */
export const PageProse = function PageProse({
  intro,
  paragraphs,
}: PageProseProps) {
  return (
    <div className={cx('full-bleed', styles['page-prose'])}>
      <div className={cx('stack', styles.column)}>
        <PageIntro intro={intro} />
        <Prose paragraphs={paragraphs} />
      </div>
    </div>
  );
};
