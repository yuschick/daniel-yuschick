import type { StaticImageData } from 'next/image';

/** A headshot to download, with alt text to copy (media-kit, HeadshotCard). */
export interface HeadshotItem {
  /** The suggested alt text, shown and copied as it is. */
  alt: string;
  /** The file's name in `assets/`, which the saved download keeps (D4). */
  fileName: string;
  /** The file, imported, so its URL and pixel size come from it (D4). */
  image: StaticImageData;
  /** The download's visible text, naming its format and size (D4). */
  label: string;
  /** The line under the title: the pixel size, or the format (D4). */
  subtitle: string;
  /** The card's `h3`. */
  title: string;
}

export interface HeadshotCardProps {
  item: HeadshotItem;
}
