import type { OwnWidthProps } from './ArticleBlock.types';

/** Media narrower than this keeps its own width, so it stays sharp (article D6). */
const FULL_WIDTH_FROM = 1000;

/** Holds an image or a video to its own width when it's a small one. */
export const OwnWidth = function OwnWidth({ children, media }: OwnWidthProps) {
  return (
    <div
      style={
        media.width < FULL_WIDTH_FROM
          ? { maxInlineSize: `${String(media.width)}px` }
          : undefined
      }
    >
      {children}
    </div>
  );
};
