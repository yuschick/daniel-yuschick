import { escapeMarkdown } from './escapeMarkdown';

export interface ParagraphOptions {
  /** Plain text, escaped here. */
  text: string;
}

/**
 * Renders a paragraph of plain text.
 *
 * @returns The escaped text, as one block.
 */
export function paragraph({ text }: ParagraphOptions): string {
  return escapeMarkdown(text);
}
