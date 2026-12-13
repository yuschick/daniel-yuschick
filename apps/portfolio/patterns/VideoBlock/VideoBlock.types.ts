import type { StaticImageData } from 'next/image';

export interface VideoBlockProps {
  /** The line under the video, which also names it. */
  caption: string;
  /** What happens in it, since it has no sound to caption (article D20). */
  description: string;
  /** The still shown until it plays, at the video's own size. */
  poster: StaticImageData;
  src: string;
}
