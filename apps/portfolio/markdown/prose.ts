import type {
  ProseParagraph,
  ProseSegment,
} from '@portfolio-patterns/Prose/Prose.types';

import { escapeMarkdown } from './escapeMarkdown';
import { link } from './link';

interface SegmentOptions {
  segment: ProseSegment;
}

/** One segment, as the page renders it: plain, stressed or a link. */
function segmentMarkdown({ segment }: SegmentOptions): string {
  switch (segment.kind) {
    case 'emphasis':
      return `*${escapeMarkdown(segment.text)}*`;
    case 'link':
      return link({ href: segment.href, label: segment.label });
    case 'text':
      return escapeMarkdown(segment.text);
  }
}

export interface ProseOptions {
  paragraph: ProseParagraph;
}

/**
 * Renders one paragraph of running text from the segments the Prose pattern
 * walks, so the twin can't hold a link or an emphasis the page doesn't
 * (about D2, D12). Segments carry their own spaces, so they join with none.
 *
 * @returns The paragraph, as one block.
 */
export function prose({ paragraph }: ProseOptions): string {
  return paragraph.map((segment) => segmentMarkdown({ segment })).join('');
}
