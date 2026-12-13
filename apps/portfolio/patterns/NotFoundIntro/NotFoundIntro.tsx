import { BackButton } from '@portfolio-patterns/BackButton';
import { Link } from '@portfolio-patterns/Link';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Typography } from '@dy/react';

import styles from './NotFoundIntro.module.css';
import type { NotFoundIntroProps } from './NotFoundIntro.types';

/** The 404's one band: what happened, and the two ways out (not-found D2, D4). */
export const NotFoundIntro = function NotFoundIntro({
  notFound,
}: NotFoundIntroProps) {
  const { backLabel, body, homeAction } = notFound;

  return (
    <PageLayout mainSize="fill">
      <PageIntro intro={notFound}>
        <Typography size="m">{body}</Typography>
        <div className={cx('cluster', styles.actions)}>
          <Anchor
            as={Link}
            href={homeAction.href}
            intent="brand"
            size="m"
            variant="filled"
          >
            {homeAction.label}
          </Anchor>
          <BackButton label={backLabel} />
        </div>
      </PageIntro>
    </PageLayout>
  );
};
