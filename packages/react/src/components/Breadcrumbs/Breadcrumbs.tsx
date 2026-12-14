import type { BreadcrumbsProps } from './Breadcrumbs.types';
import { BreadcrumbsItem } from './BreadcrumbsItem';
import { getBreadcrumbsProps } from './getBreadcrumbsProps';

export const Breadcrumbs = function Breadcrumbs({
  ref: externalRef,
  'aria-label': ariaLabel = 'Breadcrumb',
  children,
  ...htmlAttributes
}: BreadcrumbsProps) {
  const { listProps, navProps } = getBreadcrumbsProps({
    ariaLabel,
    children,
    htmlAttributes,
  });

  return (
    <nav ref={externalRef} {...navProps}>
      <ol {...listProps}>{children}</ol>
    </nav>
  );
};

// The part is a static property, so consumers write Breadcrumbs.Item (FS-04).
Breadcrumbs.Item = BreadcrumbsItem;
