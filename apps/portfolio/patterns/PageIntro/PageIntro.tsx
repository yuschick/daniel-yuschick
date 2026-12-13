import { cx } from '@portfolio-utils/cx';

import { Heading, Typography } from '@dy/react';

import styles from './PageIntro.module.css';
import type { PageIntroProps } from './PageIntro.types';

/**
 * A page's eyebrow, `h1`, accent rule and lede, shared by every page but Home
 * so the lede's display/s stopgap lives in one module (speaking D9). A page
 * below another shows Breadcrumbs in the eyebrow's place (case-study D4).
 * What introduces the page further, such as its running text, is its children.
 */
export const PageIntro = function PageIntro({
  breadcrumbs,
  children,
  intro,
  titleSize = 'prose',
}: PageIntroProps) {
  return (
    <div
      className={cx(
        'stack',
        styles['page-intro'],
        styles[`title-size-${titleSize}`],
      )}
    >
      <div className={cx('stack', styles.heading)}>
        {breadcrumbs ?? (
          <Typography
            casing="uppercase"
            intent="brand"
            size="s"
            weight="strong"
          >
            {intro.eyebrow}
          </Typography>
        )}
        <Heading as="h1" intent="strong" size="l">
          {intro.title}
        </Heading>
        <span aria-hidden="true" className={styles.accent} />
      </div>
      {/* Display/s, which no Typography size offers yet: an exception to home-shell D1 (about D11) */}
      <p className={styles.lede}>{intro.lede}</p>
      {children}
    </div>
  );
};
