import { Typography } from '@dy/react';

import styles from './Badge.module.css';
import type { BadgeProps } from './Badge.types';

/**
 * A static label, such as an article's tag (writing D18). It isn't a control:
 * it has no hover, focus or pointer, and it's a filled pill, so it doesn't
 * read as an outlined Button. Its one look is the neutral intent. Others wait
 * for a use, and for `/spec badge`.
 */
export const Badge = function Badge({ children }: BadgeProps) {
  return (
    <span className={styles.badge}>
      <Typography as="span" size="s" weight="strong">
        {children}
      </Typography>
    </span>
  );
};
