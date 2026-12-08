import { escapeMarkdown } from './escapeMarkdown';
import { absoluteUrl } from './link';

export interface ImageOptions {
  /** The image's alt text (A11Y-08), escaped here. */
  alt: string;
  /** The image's path, such as `StaticImageData`'s `src`, or a URL. */
  src: string;
}

/**
 * Renders an image with an absolute source (home-sections D9).
 *
 * @returns The image, such as `![alt](https://danielyuschick.com/…)`.
 */
export function image({ alt, src }: ImageOptions): string {
  return `![${escapeMarkdown(alt)}](${absoluteUrl({ href: src })})`;
}
