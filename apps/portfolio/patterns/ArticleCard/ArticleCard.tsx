import { labels } from '@portfolio-content/home';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './ArticleCard.module.css';
import type { ArticleCardProps } from './ArticleCard.types';

/**
 * One article: its publication and date, title and summary, and links to the
 * on-site copy and the publication's (home-sections, ArticleCard).
 */
export const ArticleCard = function ArticleCard({
  article: { date, href, publication, publicationHref, summary, title },
}: ArticleCardProps) {
  return (
    <Card>
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <div className={cx('cluster', styles.meta)}>
            <Typography
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              {publication}
            </Typography>
            <Typography as="time" dateTime={date} intent="subtle" size="s">
              {formatDate({ iso: date, style: 'numeric' })}
            </Typography>
          </div>
          <Heading as="h3" intent="strong" size="s">
            {title}
          </Heading>
        </div>
      </Card.Title>
      <Card.Content>
        <Typography size="m">{summary}</Typography>
      </Card.Content>
      <Card.Actions>
        <div className={cx('stack', styles.links)}>
          <div>
            <Anchor
              as={Link}
              aria-label={linkName({
                context: title,
                label: labels.readArticle,
              })}
              href={href}
              iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}
              intent="brand"
              variant="inline"
            >
              {labels.readArticle}
            </Anchor>
          </div>
          <div>
            <Anchor
              as={Link}
              href={publicationHref}
              iconTrailing={linkIcon({
                href: publicationHref,
                icon: ArrowRightIcon,
              })}
              // Subtle, so the publication's copy reads as secondary to this site's
              intent="subtle"
              variant="inline"
            >
              {`${labels.readOn} ${publication}`}
            </Anchor>
          </div>
        </div>
      </Card.Actions>
    </Card>
  );
};
