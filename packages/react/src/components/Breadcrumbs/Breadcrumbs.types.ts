import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

import type { AnchorProps } from '../Anchor';

/**
 * The native attributes the `<nav>` accepts. Its name is only `aria-label`, and
 * its role, tab stop and children are Breadcrumbs' own (D9).
 */
type BreadcrumbsHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

export interface BreadcrumbsProps extends BreadcrumbsHTMLAttributes {
  /** The landmark's name, never empty. Pass a translated one on a page in another language (D9). */
  'aria-label'?: string;
  /** `Breadcrumbs.Item` elements, from the top of the site down. Only the last can be the current page (D8). */
  children: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
}

export interface GetBreadcrumbsPropsOptions {
  ariaLabel: string;
  children: React.ReactNode;
  htmlAttributes: Omit<BreadcrumbsProps, 'aria-label' | 'children' | 'ref'>;
}

export interface GetBreadcrumbsPropsReturn {
  /** The `<ol>`'s props. */
  listProps: React.ComponentPropsWithoutRef<'ol'>;
  /** The `<nav>`'s finished props. */
  navProps: React.ComponentPropsWithoutRef<'nav'>;
}

/**
 * The native attributes the `<li>` accepts. The visible text is the item's only
 * name, and nothing can make the `<li>` a control (D3).
 */
type BreadcrumbsItemHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLLIElement>,
  | 'aria-current'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

interface BreadcrumbsItemBaseProps extends BreadcrumbsItemHTMLAttributes {
  /** The page's name, in its natural case. CSS uppercases it (A11Y-15). */
  children: string;
  ref?: React.Ref<HTMLLIElement>;
}

interface BreadcrumbsItemLinkProps extends BreadcrumbsItemBaseProps {
  /** What the link renders as: Anchor's own `<a>`, or a component such as the app's router link (D5). */
  as?: AnchorProps['as'];
  /** The page the link goes to. */
  href: string;
}

interface BreadcrumbsItemCurrentProps extends BreadcrumbsItemBaseProps {
  /** Only a link takes `as`. */
  as?: never;
  /** Left out, the item is the current page. */
  href?: never;
}

/**
 * `href` decides what an item is: a link with it, the current page without it,
 * so `as` without `href` fails type-checking (TS-08, D6).
 */
export type BreadcrumbsItemProps =
  BreadcrumbsItemLinkProps | BreadcrumbsItemCurrentProps;

export interface GetBreadcrumbsItemPropsOptions {
  htmlAttributes: Omit<
    BreadcrumbsItemProps,
    'as' | 'children' | 'href' | 'ref'
  >;
}

export interface GetBreadcrumbsItemPropsReturn {
  /** The look of the link, which is all Anchor's (D5). */
  anchorProps: {
    intent: Extract<AnchorProps['intent'], 'brand'>;
    variant: Extract<AnchorProps['variant'], 'inline'>;
  };
  /** The current page's `<span>`'s props, with the derived `aria-current` (D6). */
  currentProps: React.ComponentPropsWithoutRef<'span'>;
  /** The `<li>`'s finished props. */
  itemProps: React.ComponentPropsWithoutRef<'li'>;
}
