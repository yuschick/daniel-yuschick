/** The sites an article can show a demo or a video from. */
export type EmbedProvider = 'codepen' | 'vimeo';

export interface EmbedBlockProps {
  /** The demo's own page, which the link out opens. */
  href: string;
  provider: EmbedProvider;
  /** The demo's title, which also names its `iframe`. */
  title: string;
}
