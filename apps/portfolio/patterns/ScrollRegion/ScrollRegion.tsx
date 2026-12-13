'use client';

import styles from './ScrollRegion.module.css';
import type { ScrollRegionProps } from './ScrollRegion.types';
import { useScrollRegion } from './useScrollRegion';

/**
 * A container that scrolls its content sideways, such as a long line of code
 * or a wide table, so the page never does (1.4.10). While it scrolls it's a
 * named region that takes focus, and a short one adds no tab stop (article
 * D17).
 */
export const ScrollRegion = function ScrollRegion({
  children,
  label,
}: ScrollRegionProps) {
  const { regionProps } = useScrollRegion({ label });

  return (
    <div {...regionProps} className={styles['scroll-region']}>
      {children}
    </div>
  );
};
