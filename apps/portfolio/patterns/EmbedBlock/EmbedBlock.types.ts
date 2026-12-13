import type { EmbedProvider } from '@portfolio-content/embeds';

export interface EmbedBlockProps {
  /** The demo's own page, which the link out opens. */
  href: string;
  provider: EmbedProvider;
  /** The demo's title, which also names its `iframe`. */
  title: string;
}
