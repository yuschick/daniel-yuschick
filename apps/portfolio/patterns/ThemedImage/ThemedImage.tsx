import { cx } from '@portfolio-utils/cx';
import { isThemedImage } from '@portfolio-utils/imageSource';
import Image from 'next/image';

import styles from './ThemedImage.module.css';
import type { ThemedImageProps } from './ThemedImage.types';

/**
 * An image that can follow the site's theme (home-shell D22). A pair is two
 * `<img>`s, and CSS shows one, so it's right on the first paint and needs no
 * JavaScript. `<picture>` can't do this: its `media` only knows the device's
 * theme, not the one ThemeToggle pins.
 *
 * A pair is always lazy, because a hidden lazy image is never fetched and a
 * hidden eager one is. An eager pair keeps its high priority.
 */
export const ThemedImage = function ThemedImage({
  alt,
  className,
  isEager = false,
  placeholder,
  sizes,
  src,
}: ThemedImageProps) {
  const fetchPriority = isEager ? 'high' : undefined;

  if (!isThemedImage(src)) {
    return (
      <Image
        alt={alt}
        className={className}
        fetchPriority={fetchPriority}
        loading={isEager ? 'eager' : 'lazy'}
        placeholder={placeholder}
        sizes={sizes}
        src={src}
      />
    );
  }

  return (
    <>
      <Image
        alt={alt}
        className={cx(className, styles.dark)}
        fetchPriority={fetchPriority}
        loading="lazy"
        placeholder={placeholder}
        sizes={sizes}
        src={src.dark}
      />
      <Image
        alt={alt}
        className={cx(className, styles.light)}
        fetchPriority={fetchPriority}
        loading="lazy"
        placeholder={placeholder}
        sizes={sizes}
        src={src.light}
      />
    </>
  );
};
