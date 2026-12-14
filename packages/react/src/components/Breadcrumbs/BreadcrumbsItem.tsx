import { Anchor } from '../Anchor';
import type { BreadcrumbsItemProps } from './Breadcrumbs.types';
import { getBreadcrumbsItemProps } from './getBreadcrumbsItemProps';

export const BreadcrumbsItem = function BreadcrumbsItem({
  ref: externalRef,
  as = 'a',
  children,
  // Intentionally `undefined` by default: the item is then the current page (RX-03, D6).
  href,
  ...htmlAttributes
}: BreadcrumbsItemProps) {
  const { anchorProps, currentProps, itemProps } = getBreadcrumbsItemProps({
    htmlAttributes,
  });

  return (
    <li ref={externalRef} {...itemProps}>
      {href === undefined ? (
        <span {...currentProps}>{children}</span>
      ) : (
        <Anchor as={as} href={href} {...anchorProps}>
          {children}
        </Anchor>
      )}
    </li>
  );
};
