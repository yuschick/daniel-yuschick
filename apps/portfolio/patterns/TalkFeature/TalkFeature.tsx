import onStage from '@portfolio-assets/speaking/on-stage.jpg';
import { articlePage } from '@portfolio-content/article-page';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { Section } from '@portfolio-patterns/Section';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';
import Image from 'next/image';

import { Anchor, Heading, Typography } from '@dy/react';

import styles from './TalkFeature.module.css';
import type { TalkFeatureProps } from './TalkFeature.types';

/**
 * The talk an article belongs to, with its newest recording, beside a photo
 * cut to the hero's angle (article D22). The photo is decoration, the same
 * for every talk, and hosted here, so nothing is requested from YouTube.
 */
export const TalkFeature = function TalkFeature({
  appearance: { date, event, videoHref },
  talk,
}: TalkFeatureProps) {
  const { description, id, title, watch } = articlePage.talk;

  return (
    <div className={cx('page-grid', styles['talk-feature'])}>
      <Section
        background="brand"
        description={description}
        id={id}
        title={title}
      >
        <div className={cx('stack', styles.content)}>
          <div className={cx('stack', styles.talk)}>
            <Heading as="h3" intent="strong" size="s">
              {talk.title}
            </Heading>
            <Typography size="m">
              {event.name} ·{' '}
              <Typography as="time" dateTime={date} size="m">
                {formatDate({ iso: date, style: 'numeric' })}
              </Typography>
            </Typography>
          </div>
          <div className={styles.action}>
            <Anchor
              as={Link}
              href={videoHref}
              iconTrailing={linkIcon({ href: videoHref })}
              intent="strong"
              size="l"
              variant="filled"
            >
              {watch}
            </Anchor>
          </div>
        </div>
      </Section>
      <div className={styles.photo}>
        <Image
          alt=""
          className={styles.image}
          sizes="(width >= 67rem) 50rem, (width >= 40.5rem) 37.5rem, 100vw"
          src={onStage}
        />
      </div>
    </div>
  );
};
