import type { ImageSource } from '@portfolio-utils/imageSource';

/** An image in running content, with its caption. */
export interface FigureContent {
  /** What the image shows, for its `alt` (A11Y-04). */
  alt: string;
  caption?: string;
  /** The imported image, or one for each theme, so its size comes from the file. */
  src: ImageSource;
}

export interface FigureProps {
  figure: FigureContent;
  /** Whether it's in view on load, such as a page's hero, so it's fetched first. */
  isEager?: boolean;
  /** The image's rendered width at each layout, for `next/image`. */
  sizes: string;
}
