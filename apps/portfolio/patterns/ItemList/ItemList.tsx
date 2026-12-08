import { cx } from '@portfolio-utils/cx';

import styles from './ItemList.module.css';
import type { ItemListProps } from './ItemList.types';

/**
 * A row of like items: a list, so a screen reader announces how many there
 * are, laid out as the `grid` composition (home-sections D3). Each `<li>` is
 * a grid, so a Card in it stretches to the row's height.
 */
export const ItemList = function ItemList({
  children,
  minItemSize,
  space = 'l',
}: ItemListProps) {
  return (
    <ul
      className={cx(
        'grid',
        styles.list,
        styles[`min-item-size-${minItemSize}`],
        styles[`space-${space}`],
      )}
      role="list"
    >
      {children}
    </ul>
  );
};
