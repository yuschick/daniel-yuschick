'use client';

import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './TableOfContents.module.css';
import type { TableOfContentsProps } from './TableOfContents.types';
import { useIndicator } from './useIndicator';

/**
 * An article's sections as links to them, with the one being read marked by
 * its weight and a bar that slides to it (article D14). It's plain fragment
 * links, so it works without JavaScript, only without the mark.
 */
export const TableOfContents = function TableOfContents({
  currentId,
  items,
  onSelect,
}: TableOfContentsProps) {
  const { listRef } = useIndicator({ currentId });

  return (
    <ol
      className={cx('stack', styles['table-of-contents'])}
      data-has-current={currentId === undefined ? undefined : 'true'}
      ref={listRef}
      role="list"
    >
      {items.map(({ id, title }) => {
        const isCurrent = id === currentId;

        return (
          <li key={id}>
            <Link
              aria-current={isCurrent ? 'true' : undefined}
              className={styles.link}
              href={`#${id}`}
              onClick={onSelect}
            >
              <Typography
                as="span"
                intent={isCurrent ? 'strong' : 'neutral'}
                size="m"
                weight={isCurrent ? 'strong' : 'default'}
              >
                {title}
              </Typography>
            </Link>
          </li>
        );
      })}
    </ol>
  );
};
