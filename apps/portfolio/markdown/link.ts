import { PLACEHOLDER_HREF } from '@portfolio-content/events';
import { site } from '@portfolio-content/site';

import { escapeMarkdown } from './escapeMarkdown';

export interface AbsoluteUrlOptions {
  /** An app route, a path, another site or a `mailto:`. */
  href: string;
}

/**
 * Resolves a destination against `site.url`, so the twin stands on its own
 * (home-sections D9). Another site and a `mailto:` come back unchanged.
 * Parentheses are percent-encoded, so they can't end a Markdown destination.
 *
 * @returns The absolute URL.
 */
export function absoluteUrl({ href }: AbsoluteUrlOptions): string {
  return new URL(href, site.url).href
    .replaceAll('(', '%28')
    .replaceAll(')', '%29');
}

export interface LinkOptions {
  /** The destination. `PLACEHOLDER_HREF` renders the label alone. */
  href: string;
  /** Plain text, escaped here. */
  label: string;
}

/**
 * Renders an inline link with an absolute destination. A filler link
 * (`PLACEHOLDER_HREF`, D12) renders as its plain text, so an agent never
 * follows it.
 *
 * @returns The link, such as `[All work](https://danielyuschick.com/work)`.
 */
export function link({ href, label }: LinkOptions): string {
  const text = escapeMarkdown(label);

  if (href === PLACEHOLDER_HREF) {
    return text;
  }

  return `[${text}](${absoluteUrl({ href })})`;
}
