import type { EmbedProvider } from '@portfolio-content/embeds';

export interface EmbedUrlOptions {
  href: string;
  provider: EmbedProvider;
}

/**
 * Turns a demo's page into the address its `iframe` loads: a CodePen on its
 * result, and a Vimeo video without tracking (article D21).
 *
 * @returns The embed's URL.
 */
export function embedUrl({ href, provider }: EmbedUrlOptions): string {
  const { origin, pathname } = new URL(href);

  if (provider === 'codepen') {
    return `${origin}${pathname.replace('/pen/', '/embed/')}?default-tab=result`;
  }

  return `https://player.vimeo.com/video/${pathname.split('/').filter(Boolean).at(-1) ?? ''}?dnt=1`;
}
