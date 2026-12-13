/** The longest run of backticks in the code. */
function longestRun(text: string): number {
  return Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
}

export interface CodeOptions {
  /** The code as written: Markdown escapes nothing inside code. */
  text: string;
}

/**
 * Renders inline code, in a longer run of backticks than any it holds.
 *
 * @returns The code span.
 */
export function code({ text }: CodeOptions): string {
  const ticks = '`'.repeat(longestRun(text) + 1);
  // A space keeps a backtick at either end from joining the delimiter
  const space = /^`|`$/.test(text) ? ' ' : '';

  return `${ticks}${space}${text}${space}${ticks}`;
}

export interface CodeFenceOptions extends CodeOptions {
  /** The fence's language, such as `tsx`. */
  language: string;
}

/**
 * Renders a fenced code block, in a longer fence than any it holds.
 *
 * @returns The block, with the code exactly as written.
 */
export function codeFence({ language, text }: CodeFenceOptions): string {
  const fence = '`'.repeat(Math.max(3, longestRun(text) + 1));

  return `${fence}${language}\n${text}\n${fence}`;
}
