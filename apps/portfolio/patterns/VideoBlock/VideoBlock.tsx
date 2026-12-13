import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './VideoBlock.module.css';
import type { VideoBlockProps } from './VideoBlock.types';

/**
 * A silent recording that plays only when asked, with the browser's own
 * controls, its caption and a description of what happens (article D20).
 */
export const VideoBlock = function VideoBlock({
  caption,
  description,
  poster,
  src,
}: VideoBlockProps) {
  return (
    <figure className={cx('stack', styles['video-block'])}>
      <video
        aria-label={caption}
        className={styles.video}
        controls
        height={poster.height}
        muted
        playsInline
        poster={poster.src}
        preload="metadata"
        src={src}
        width={poster.width}
      />
      <figcaption className={cx('stack', styles.caption)}>
        <Typography as="span" size="s" weight="strong">
          {caption}
        </Typography>
        <Typography as="span" intent="subtle" size="s">
          {description}
        </Typography>
      </figcaption>
    </figure>
  );
};
