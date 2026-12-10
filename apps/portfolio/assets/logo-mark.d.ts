/*
 * Next types every `.svg` import as `any`, to leave room for SVGR. The logo
 * mark's SVGs are plain static images the Media kit offers for download
 * (media-kit D4), so this narrower pattern, which wins over `*.svg` as the
 * longer prefix, keeps them typed like the PNGs, as logos/logos.d.ts does.
 */
declare module '@portfolio-assets/daniel-yuschick--logo--mark*.svg' {
  import type { StaticImageData } from 'next/image';

  const content: StaticImageData;
  export default content;
}
