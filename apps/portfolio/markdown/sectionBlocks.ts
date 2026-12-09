import type { HomeSection } from '@portfolio-content/home';

import { heading } from './heading';
import { link } from './link';
import { paragraph } from './paragraph';

export interface SectionBlocksOptions {
  /** The section's content, after its header. */
  content: string[];
  /** The Section's header fields, as the page passes them. */
  section: HomeSection;
}

/**
 * A Section as its twin reads: its `##`, description and action, then its
 * content (home-sections D9). Home and Speaking render their Sections with it.
 *
 * @returns The blocks, in page order.
 */
export function sectionBlocks({
  content,
  section,
}: SectionBlocksOptions): string[] {
  return [
    heading({ level: 2, text: section.title }),
    ...(section.description === undefined
      ? []
      : [paragraph({ text: section.description })]),
    ...(section.action === undefined ? [] : [link(section.action)]),
    ...content,
  ];
}
