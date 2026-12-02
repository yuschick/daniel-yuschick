import { getHeadingProps } from './getHeadingProps';
import type { HeadingProps } from './Heading.types';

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
