/*
 * Next types every `.svg` import as `any`, to leave room for SVGR. The logo
 * wall's SVGs are plain static images, so this narrower pattern, which wins
 * over `*.svg` as the longer prefix, keeps them typed like the PNGs.
 */
declare module '@portfolio-assets/logos/*.svg' {
  import type { StaticImageData } from 'next/image';

  const content: StaticImageData;
  export default content;
}
