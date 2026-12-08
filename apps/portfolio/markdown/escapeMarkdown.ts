/** Characters that open inline Markdown anywhere in a line. */
const INLINE_SYNTAX = /[\\`*_[\]<~]/g;

/** An entity reference, such as `&amp;`, which Markdown would decode. */
const ENTITY = /&(?=#?\w+;)/g;

/** A block marker at the start of a line: a heading, quote, list item or rule. */
const BLOCK_MARKER = /^([#>+=-])/;

/** A number followed by `.` or `)`, which starts an ordered list. */
const ORDERED_MARKER = /^(\d+)([.)])/;

/**
 * Escapes plain text so Markdown shows it as written. It escapes only what
 * would change the rendering, so the twin stays readable (home-sections D9).
 *
 * @param text - Plain text from the content modules.
 * @returns The text, safe to place inline or at the start of a block.
 */
export function escapeMarkdown(text: string): string {
  return text
    .replace(INLINE_SYNTAX, '\\$&')
    .replace(ENTITY, '\\&')
    .replace(BLOCK_MARKER, '\\$1')
    .replace(ORDERED_MARKER, '$1\\$2');
}
