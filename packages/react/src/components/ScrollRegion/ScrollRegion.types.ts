import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

/**
 * The native attributes the region accepts. Its role, name and tab stop come
 * and go together, so only the region sets them (D6, D7).
 */
type ScrollRegionHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLDivElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

export interface ScrollRegionProps extends ScrollRegionHTMLAttributes {
  /** What the content is, such as "Browser support", unique on the page. Names the region while it scrolls (D6). */
  'aria-label': string;
  /** The content that has to keep its shape, such as a table or a block of code. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export interface UseScrollRegionOptions {
  ariaLabel: string;
  externalRef?: ScrollRegionProps['ref'];
  htmlAttributes: Omit<ScrollRegionProps, 'aria-label' | 'children' | 'ref'>;
}

export interface UseScrollRegionReturn {
  /** The content `<div>`'s ref and class. */
  contentProps: React.ComponentPropsWithRef<'div'>;
  /** The root's finished props, which make it a named tab stop only while it scrolls. */
  regionProps: React.ComponentPropsWithRef<'div'>;
}
