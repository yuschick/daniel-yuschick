import type { CodeToken } from './highlightCode';

export interface KeyedToken extends CodeToken {
  /** Where the token starts in its line, which no two tokens share. */
  key: number;
}

export interface KeyedLine {
  /** The line's number, from 1. */
  key: number;
  tokens: KeyedToken[];
}

export interface KeyTokensOptions {
  lines: CodeToken[][];
}

/**
 * Gives each line and token a React key from its place in the code.
 *
 * @returns The lines, each with its key and keyed tokens.
 */
export function keyTokens({ lines }: KeyTokensOptions): KeyedLine[] {
  return lines.map((line, index) => {
    let offset = 0;

    const tokens = line.map((token) => {
      const key = offset;

      offset += token.text.length;

      return { ...token, key };
    });

    return { key: index + 1, tokens };
  });
}
