import { escapeMarkdown } from './escapeMarkdown';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingOptions {
  /** The outline level, matching the page's heading (home-sections D4). */
  level: HeadingLevel;
  /** Plain text, escaped here. */
  text: string;
}

/**
 * Renders an ATX heading.
 *
 * @returns The heading, such as `## Good company`.
 */
export function heading({ level, text }: HeadingOptions): string {
  return `${'#'.repeat(level)} ${escapeMarkdown(text)}`;
}
