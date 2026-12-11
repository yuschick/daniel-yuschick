import type { StaticImageData } from 'next/image';

export interface BrandLogo {
  /** The organization's name, which is the logo's accessible name. */
  name: string;
  /** The single-colour logo file. Only its alpha is used, as a mask. */
  src: StaticImageData;
}

export interface LogoWallProps {
  logos: BrandLogo[];
}
