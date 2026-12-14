import { cx } from '@portfolio-utils/cx';
import { getImageProps } from 'next/image';

import { Typography } from '@dy/react';

import styles from './VideoBlock.module.css';
import type { VideoBlockProps } from './VideoBlock.types';

/** The article's column, the widest a video gets (article D6). */
const POSTER_WIDTH = 912;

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
  // `poster` takes one URL and no `srcset`, so this is the size for 2x screens
  const { props: optimizedPoster } = getImageProps({
    alt: '',
    src: poster,
    width: POSTER_WIDTH,
  });

  return (
    <figure className={cx('stack', styles['video-block'])}>
      <video
        aria-label={caption}
        className={styles.video}
        controls
        height={poster.height}
        muted
        playsInline
        poster={optimizedPoster.src}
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
