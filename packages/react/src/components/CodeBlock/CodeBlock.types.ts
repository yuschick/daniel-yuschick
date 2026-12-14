import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

import type { CopyButtonProps } from '../CopyButton';
import type { ScrollRegionProps } from '../ScrollRegion';

/** What a token can be. Each role but `plain` has a color of its own (D2). */
export const CODE_TOKEN_ROLES = [
  'comment',
  'keyword',
  'name',
  'plain',
  'punctuation',
  'string',
] as const;

export type CodeTokenRole = (typeof CODE_TOKEN_ROLES)[number];

/** A run of code on one line, as the consumer's highlighter splits it (D1). */
export interface CodeToken {
  role: CodeTokenRole;
  text: string;
}

/**
 * The native attributes the figure accepts. Its role is fixed, one `aria-label`
 * names all three parts, and the code region is the tab stop (D8).
 */
type CodeBlockHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

export interface CodeBlockProps extends CodeBlockHTMLAttributes {
  /** What the code is, such as "TSX code 3", unique on the page. Names the figure, the copy button and the code region (D8). */
  'aria-label': string;
  /** The code, copied exactly as written. */
  code: string;
  /** The language's short name, such as "TSX". */
  languageText: string;
  /**
   * The highlighted code: one array of tokens per line, empty for a blank line.
   * It has to spell out `code`, or what's shown and what's copied differ (D7).
   */
  lines?: CodeToken[][];
  ref?: React.Ref<HTMLElement>;
}

export interface GetCodeBlockPropsOptions {
  ariaLabel: string;
  code: string;
  htmlAttributes: CodeBlockHTMLAttributes;
  lines?: CodeToken[][];
}

interface KeyedToken extends CodeToken {
  /** The role's class. `plain` has no rule, and no element to put it on. */
  className?: string;
  /** Where the token starts in its line. */
  key: number;
}

interface KeyedLine {
  /** The line's position, from 0. */
  key: number;
  tokens: KeyedToken[];
}

export interface GetCodeBlockPropsReturn {
  bodyProps: React.ComponentPropsWithoutRef<'div'>;
  copyButtonProps: Pick<
    CopyButtonProps,
    'aria-label' | 'copiedAriaLabel' | 'text' | 'variant'
  >;
  headerProps: React.ComponentPropsWithoutRef<'div'>;
  /** `undefined` with no `lines`, when `code` is shown as it is. */
  keyedLines?: KeyedLine[];
  preProps: React.ComponentPropsWithoutRef<'pre'>;
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'figure'>;
  scrollRegionProps: Pick<ScrollRegionProps, 'aria-label'>;
}
