import type { StaticImageData } from 'next/image';

/** A logo mark to download (media-kit, LogoMarkCard). */
export interface LogoMarkItem {
  /** The background the file is for, which its preview tile shows (D11). */
  background: 'dark' | 'light';
  /** The file's name in `assets/`, which the saved download keeps (D4). */
  fileName: string;
  /** The SVG, imported (D4). */
  image: StaticImageData;
  /** The download's visible text, "Download SVG" (D4). */
  label: string;
  /** The card's `h3`. */
  title: string;
}

export interface LogoMarkCardProps {
  item: LogoMarkItem;
}
