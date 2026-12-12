import { bookEyebrow, bookFacts, bookSynopsis } from '@portfolio-content/books';
import { goodreadsLabel, writingLabels } from '@portfolio-content/writing';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import { Anchor, Heading, Typography } from '@dy/react';

import styles from './BookFeature.module.css';
import type { BookFeatureProps } from './BookFeature.types';

/** The cover's width: 20rem at most beside the details, or the card's on a phone. */
const COVER_SIZES = '(min-width: 36rem) 20rem, 85vw';

/**
 * One book: its cover beside everything there is to know about it yet
 * (writing D14). It renders its own `<li>`, so the list announces the count.
 * Once its container is too narrow for both, it's a card with the cover on top.
 */
export const BookFeature = function BookFeature({ book }: BookFeatureProps) {
  const { cover, hook, links, slug, title } = book;
  const synopsis = bookSynopsis({ book });
  const hasLinks = Boolean(links.amazon) || Boolean(links.goodreads);

  return (
    <li className={styles['book-feature']}>
      <article aria-labelledby={slug} className={styles.book}>
        {cover ? (
          <Image
            alt={cover.alt}
            className={styles.cover}
            sizes={COVER_SIZES}
            src={cover.src}
          />
        ) : (
          // Decoration: the heading already names the book
          <div
            aria-hidden="true"
            className={cx(styles.cover, styles.placeholder)}
          >
            <Typography intent="subtle" size="s">
              {writingLabels.coverComingSoon}
            </Typography>
          </div>
        )}
        <div className={cx('stack', styles.details)}>
          <div className={cx('stack', styles.header)}>
            <Typography
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              {bookEyebrow({ book })}
            </Typography>
            <Heading as="h3" id={slug} intent="strong" size="m">
              {title}
            </Heading>
          </div>
          {hook !== undefined && (
            <Typography intent="highlight" size="l" weight="strong">
              {hook}
            </Typography>
          )}
          {synopsis.length > 0 && (
            <div className={cx('stack', styles.synopsis)}>
              {synopsis.map((paragraph) => (
                <Typography key={paragraph} size="m">
                  {paragraph}
                </Typography>
              ))}
            </div>
          )}
          <dl className={cx('cluster', styles.facts)}>
            {bookFacts({ book }).map(({ description, term }) => (
              <div key={term}>
                <Typography as="dt" intent="subtle" size="s">
                  {term}
                </Typography>
                <Typography as="dd" intent="strong" size="s" weight="strong">
                  {description}
                </Typography>
              </div>
            ))}
          </dl>
          {hasLinks && (
            <div className={cx('cluster', styles.links)}>
              {links.amazon !== undefined && (
                <Anchor
                  aria-label={linkName({
                    context: title,
                    label: writingLabels.buyOnAmazon,
                  })}
                  as={Link}
                  href={links.amazon}
                  iconTrailing={linkIcon({ href: links.amazon })}
                  intent="brand"
                  variant="filled"
                >
                  {writingLabels.buyOnAmazon}
                </Anchor>
              )}
              {links.goodreads !== undefined && (
                <Anchor
                  aria-label={linkName({
                    context: title,
                    label: goodreadsLabel({ book }),
                  })}
                  as={Link}
                  href={links.goodreads}
                  iconTrailing={linkIcon({ href: links.goodreads })}
                  intent="subtle"
                  variant="outlined"
                >
                  {goodreadsLabel({ book })}
                </Anchor>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  );
};
