import { createElement } from 'react';

import { getTypographyProps } from './getTypographyProps';
import type { TypographyProps } from './Typography.types';

/**
 * The system's one component for body type: running text, intros, metadata
 * and eyebrows. It renders the native element named by `as` (default `<p>`),
 * styled by `size`, `weight`, `casing` and `intent` from the body type scale.
 *
 * Every Typography sets all four itself, so a nested one doesn't inherit from
 * the one around it. For text that keeps the surrounding type, use a native
 * inline element such as `<em>`.
 *
 * An eyebrow is `weight="strong"` with `casing="uppercase"`. `weight` is visual
 * only: render `as="strong"` or `as="em"` for importance or stress. Not for
 * headings (use Heading) or links (use Anchor with `variant="inline"`).
 *
 * @example
 * <Typography size="l" weight="light">
 *   I build design systems that teams <em>trust</em>.
 * </Typography>
 */
export const Typography = function Typography({
  ref: externalRef,
  as = 'p',
  casing = 'default',
  children,
  dateTime,
  intent = 'neutral',
  size = 'm',
  weight = 'default',
  ...htmlAttributes
}: TypographyProps) {
  const { rootProps } = getTypographyProps({
    casing,
    dateTime,
    htmlAttributes,
    intent,
    size,
    weight,
  });

  // createElement, not JSX: a JSX tag that's a union of the eight elements needs
  // a ref that fits every element type at once, which React.Ref<HTMLElement>
  // doesn't, while createElement's HTML overload accepts it with no cast (TS-09).
  return createElement(as, { ...rootProps, ref: externalRef }, children);
};
