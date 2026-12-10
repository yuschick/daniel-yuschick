/** Splits text into what a reader sees as single characters. */
const GRAPHEMES = new Intl.Segmenter('en', { granularity: 'grapheme' });

export interface CountTextOptions {
  /** The text to count. */
  text: string;
}

export interface TextCount {
  /** Graphemes, spaces and punctuation included. */
  characters: number;
  /** Runs of non-whitespace. */
  words: number;
}

/**
 * Counts a text's words and characters as Figma's bio counts do
 * (media-kit D5): a word is a run of non-whitespace, and a character is a
 * grapheme, what a reader sees as one character, so an emoji counts once.
 *
 * @returns The two counts.
 */
export function countText({ text }: CountTextOptions): TextCount {
  return {
    characters: [...GRAPHEMES.segment(text)].length,
    words: text.split(/\s+/).filter((word) => word !== '').length,
  };
}

/**
 * A bio's subtitle, from its counts (media-kit D5), so the page and its
 * Markdown twin can't drift.
 *
 * @returns Such as "44 words // 283 characters".
 */
export function formatTextCount({ text }: CountTextOptions): string {
  const { characters, words } = countText({ text });

  return `${String(words)} words // ${String(characters)} characters`;
}
