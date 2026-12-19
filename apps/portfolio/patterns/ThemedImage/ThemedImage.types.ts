import type { ImageSource } from '@portfolio-utils/imageSource';
import type { ImageProps } from 'next/image';

export interface ThemedImageProps extends Pick<
  ImageProps,
  'className' | 'placeholder'
> {
  /** What the image shows, or `""` when it's decorative (A11Y-08). Both versions share it. */
  alt: string;
  /** Whether it's in view on load, such as a page's hero, so it's fetched first. */
  isEager?: boolean;
  /** The image's rendered width at each layout, for `next/image`. */
  sizes: string;
  /** One image for both themes, or one for each. */
  src: ImageSource;
}
