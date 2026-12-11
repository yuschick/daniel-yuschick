import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import { SIZES } from '@package-types/common';
import type { Intent } from '@package-types/common';

/**
 * The elements a Heading renders, chosen from the document outline and never
 * from its size.
 */
export const HEADING_ELEMENTS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
] as const satisfies readonly (keyof HTMLElementTagNameMap)[];
export type HeadingElement = Extract<
  keyof HTMLElementTagNameMap,
  (typeof HEADING_ELEMENTS)[number]
>;

/**
 * Heading's sizes: the registry's `SIZES` plus `2xs`, a small uppercase title
 * for services and topics (D15). `SIZES` itself doesn't change.
 */
export const HEADING_SIZES = ['2xs', ...SIZES] as const;
export type HeadingSize = (typeof HEADING_SIZES)[number];

export interface HeadingProps extends SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLHeadingElement>,
  'aria-level' | 'children' | 'dangerouslySetInnerHTML' | 'role'
> {
  /** The heading element, chosen from the document outline. One `h1` per page, and never skip a level. */
  as: HeadingElement;
  /** The heading's text, written in its natural case. */
  children: string;
  /** The heading's color: `strong` for the most contrast, `neutral` for the default text color. */
  intent?: Extract<Intent, 'strong' | 'neutral'>;
  ref?: React.Ref<HTMLHeadingElement>;
  /** The heading's step on the display type scale. */
  size?: HeadingSize;
}

type HeadingOwnProps = 'as' | 'children' | 'intent' | 'ref' | 'size';

export interface GetHeadingPropsOptions {
  htmlAttributes: Omit<HeadingProps, HeadingOwnProps>;
  intent: NonNullable<HeadingProps['intent']>;
  size: NonNullable<HeadingProps['size']>;
}

export interface GetHeadingPropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'h1'>;
}
