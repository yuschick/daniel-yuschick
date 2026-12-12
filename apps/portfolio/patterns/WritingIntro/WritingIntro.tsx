import { Link, linkIcon } from '@portfolio-patterns/Link';
import { LogoWall } from '@portfolio-patterns/LogoWall';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Typography } from '@dy/react';

import styles from './WritingIntro.module.css';
import type { WritingIntroProps } from './WritingIntro.types';

/**
 * Writing's first band, shared by its views: the intro, one call to action,
 * and the publications Daniel has written for (writing, WritingIntro).
 */
export const WritingIntro = function WritingIntro({
  intro,
  publishedIn,
}: WritingIntroProps) {
  const { body, cta } = intro;

  return (
    <PageLayout mainSize="fill">
      <PageIntro intro={intro}>
        <Prose paragraphs={body} />
        {/* Its own width at the measure, the column's full width below it (work D9) */}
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
        <div className={cx('stack', styles['published-in'])}>
          <Typography
            casing="uppercase"
            intent="subtle"
            size="s"
            weight="strong"
          >
            {publishedIn.label}
          </Typography>
          <LogoWall logos={publishedIn.logos} size="s" />
        </div>
      </PageIntro>
    </PageLayout>
  );
};
