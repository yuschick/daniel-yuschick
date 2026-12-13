import { RichText } from '@portfolio-patterns/RichText';
import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './RichList.module.css';
import type { RichListProps } from './RichList.types';

/**
 * A list in an article, ordered or not, whose items hold running text and may
 * hold a list of their own. The markers are the list's own, in brand, as
 * BulletList's are.
 */
export const RichList = function RichList({
  list: { items, ordered },
}: RichListProps) {
  const List = ordered ? 'ol' : 'ul';

  return (
    <List className={cx('stack', styles['rich-list'])}>
      {items.map(({ children, text }) => (
        <li key={JSON.stringify(text)}>
          <Typography as="span" size="m">
            <RichText text={text} />
          </Typography>
          {children && (
            <div className={styles.nested}>
              <RichList list={children} />
            </div>
          )}
        </li>
      ))}
    </List>
  );
};
