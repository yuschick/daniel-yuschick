/** One run of a paragraph, in reading order (about D2). */
export type ProseSegment =
  | { kind: 'text'; text: string }
  | { kind: 'emphasis'; text: string }
  | { href: string; kind: 'link'; label: string };

/** A paragraph of running text: its segments, which carry their own spaces. */
export type ProseParagraph = ProseSegment[];

export interface ProseProps {
  paragraphs: ProseParagraph[];
}
