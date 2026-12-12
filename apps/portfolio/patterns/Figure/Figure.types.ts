import type { StaticImageData } from 'next/image';

/** An image in running content, with its caption. */
export interface FigureContent {
  /** What the image shows, for its `alt` (A11Y-04). */
  alt: string;
  caption?: string;
  /** The imported image, so its size comes from the file. */
  src: StaticImageData;
}

export interface FigureProps {
  figure: FigureContent;
  /** Whether it's in view on load, such as a page's hero, so it isn't lazy. */
  isEager?: boolean;
  /** The image's rendered width at each layout, for `next/image`. */
  sizes: string;
}
