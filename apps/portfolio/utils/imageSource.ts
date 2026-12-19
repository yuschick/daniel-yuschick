import type { StaticImageData } from 'next/image';

/** One picture drawn twice, for the dark and the light theme. Both share one size and one `alt`. */
export interface ThemedImageData {
  dark: StaticImageData;
  light: StaticImageData;
}

/** An imported image, or a pair of them, one for each theme. */
export type ImageSource = StaticImageData | ThemedImageData;

/**
 * Checks whether an image has a version for each theme.
 *
 * @param source - The image, or the pair.
 * @returns Whether it's a pair.
 */
export function isThemedImage(source: ImageSource): source is ThemedImageData {
  return 'dark' in source;
}

/**
 * The one image to use where nothing can switch themes, such as a Markdown
 * twin: the dark version of a pair (home-shell D22).
 *
 * @param source - The image, or the pair.
 * @returns The image.
 */
export function getDefaultImage(source: ImageSource): StaticImageData {
  return isThemedImage(source) ? source.dark : source;
}
