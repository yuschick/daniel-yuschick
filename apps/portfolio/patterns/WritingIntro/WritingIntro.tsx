import { LogoWall } from '@portfolio-patterns/LogoWall';
import { PageAction } from '@portfolio-patterns/PageAction';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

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
        <PageAction action={cta} />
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
