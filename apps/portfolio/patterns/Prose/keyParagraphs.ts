import type { ProseParagraph, ProseSegment } from './Prose.types';

export interface KeyedSegment {
  /** The segment's kind and where its text starts in the paragraph. */
  key: string;
  segment: ProseSegment;
}

export interface KeyedParagraph {
  /** The paragraph's own text. */
  key: string;
  segments: KeyedSegment[];
}

export interface KeyParagraphsOptions {
  paragraphs: ProseParagraph[];
}

/** The text a segment shows. */
function segmentText(segment: ProseSegment): string {
  return segment.kind === 'link' ? segment.label : segment.text;
}

/**
 * Gives each paragraph and segment a React key from its content, not its
 * array index: a paragraph by its text, a segment by its kind and where its
 * text starts, which no two segments of one paragraph share.
 *
 * @returns The paragraphs, each with its key and keyed segments.
 */
export function keyParagraphs({
  paragraphs,
}: KeyParagraphsOptions): KeyedParagraph[] {
  return paragraphs.map((paragraph) => {
    let offset = 0;

    const segments = paragraph.map((segment) => {
      const key = `${segment.kind}:${String(offset)}`;

      offset += segmentText(segment).length;

      return { key, segment };
    });

    return { key: paragraph.map(segmentText).join(''), segments };
  });
}
