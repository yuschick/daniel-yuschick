import type { StaticImageData } from 'next/image';

export interface BrandLogo {
  /** The organization's name, which is the logo's accessible name. */
  name: string;
  /** The single-color logo file. Only its alpha is used, as a mask. */
  src: StaticImageData;
}

export interface LogoWallProps {
  logos: BrandLogo[];
  /**
   * `m` is a section's centered wall. `s` is a quieter row under an intro,
   * from the content's edge (writing, LogoWall).
   * @default 'm'
   */
  size?: 'm' | 's';
}
