import { cx } from '@portfolio-utils/cx';

import styles from './ItemList.module.css';
import type { ItemListProps } from './ItemList.types';

/**
 * A row of like items: a list, so a screen reader announces how many there
 * are, laid out as the `grid` composition (home-sections D3). Each `<li>` is
 * a grid, so a Card in it fills it: the row's height, or its own with
 * `align="start"` (work D7).
 */
export const ItemList = function ItemList({
  align = 'stretch',
  children,
  minItemSize,
}: ItemListProps) {
  return (
    <ul
      className={cx(
        'grid',
        styles.list,
        styles[`align-${align}`],
        styles[`min-item-size-${minItemSize}`],
      )}
      role="list"
    >
      {children}
    </ul>
  );
};
