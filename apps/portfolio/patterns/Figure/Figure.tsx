import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import { Typography } from '@dy/react';

import styles from './Figure.module.css';
import type { FigureProps } from './Figure.types';

/**
 * An image and its caption (case-study D5). It renders what it's given: a
 * page with no image renders no Figure.
 */
export const Figure = function Figure({
  figure: { alt, caption, src },
  isEager = false,
  sizes,
}: FigureProps) {
  return (
    <figure className={cx('stack', styles.figure)}>
      <Image
        alt={alt}
        className={styles.image}
        fetchPriority={isEager ? 'high' : undefined}
        loading={isEager ? 'eager' : 'lazy'}
        sizes={sizes}
        src={src}
      />
      {caption !== undefined && (
        <Typography as="figcaption" intent="subtle" size="s">
          {caption}
        </Typography>
      )}
    </figure>
  );
};
