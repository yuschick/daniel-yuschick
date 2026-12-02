import { getHeadingProps } from './getHeadingProps';
import type { HeadingProps } from './Heading.types';

/**
 * The system's one heading component. It renders the native `<h1>`–`<h6>` named
 * by `as`, styled by `size` from the display type scale. The level and the size
 * are independent: pick the level from the document outline and the size from
 * the design.
 *
 * Keep one `h1` per page, and never skip a level. As a guide: the hero name is
 * an `h1` at `xl`, section titles are `h2` at `m`, and card, feature and list
 * titles are `h3` at `xs` or `s`.
 *
 * @example
 * <Heading as="h2">How I can help</Heading>
 */
export const Heading = function Heading({
  ref: externalRef,
  as: headingElement,
  children,
  intent = 'strong',
  size = 'm',
  ...htmlAttributes
}: HeadingProps) {
  const { rootProps } = getHeadingProps({ htmlAttributes, intent, size });
  // JSX treats a lowercase name as an intrinsic tag, so the element needs a PascalCase name.
  const HeadingTag = headingElement;

  return (
    <HeadingTag ref={externalRef} {...rootProps}>
      {children}
    </HeadingTag>
  );
};
