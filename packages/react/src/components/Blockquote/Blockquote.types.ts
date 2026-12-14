import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

export interface BlockquoteProps extends SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-roledescription'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
> {
  /**
   * Who said it, which makes it a quotation. It has no default: left out, or
   * only spaces, it's a line pulled from the text around it, which isn't
   * announced as a quotation (D1, D2).
   */
  attribution?: string;
  /** One or more plain `<p>` elements, which take the Blockquote's type. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
}

type BlockquoteOwnProps = 'attribution' | 'children' | 'ref';

export interface GetBlockquotePropsOptions {
  attribution: string | undefined;
  htmlAttributes: Omit<BlockquoteProps, BlockquoteOwnProps>;
}

export interface GetBlockquotePropsReturn {
  /** The trimmed attribution, or `undefined` for a pulled line. */
  attributionText: string | undefined;
  rootElement: 'div' | 'figure';
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.HTMLAttributes<HTMLElement>;
  textElement: 'blockquote' | 'div';
  textProps: React.HTMLAttributes<HTMLElement> & {
    'data-quotation'?: 'true';
  };
}
