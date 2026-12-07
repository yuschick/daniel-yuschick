import type {
  SanitizedHTMLAttributes,
  WithChildren,
} from '@package-internal/types/type-helpers';

/**
 * The native attributes the `<nav>` accepts. Its name comes only from the
 * union below, and its role and children are Navigation's own (D8).
 */
type NavigationHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
>;

interface NavigationBaseProps extends NavigationHTMLAttributes {
  /** `Navigation.Item` elements, each wrapped in an `<li>` (D1). */
  children: React.ReactNode;
  /** The current URL's path, such as `usePathname()`'s value. Each item derives `aria-current` from it (D2). */
  currentPath: string;
  ref?: React.Ref<HTMLElement>;
}

interface NavigationAriaLabelProps extends NavigationBaseProps {
  /** The landmark's name, such as "Primary". Can't be set with `aria-labelledby`. */
  'aria-label': string;
  /** The id of an element whose text names the landmark. Can't be set with `aria-label`. */
  'aria-labelledby'?: never;
}

interface NavigationAriaLabelledByProps extends NavigationBaseProps {
  /** The landmark's name, such as "Primary". Can't be set with `aria-labelledby`. */
  'aria-label'?: never;
  /** The id of an element whose text names the landmark. Can't be set with `aria-label`. */
  'aria-labelledby': string;
}

/**
 * A `<nav>` needs a name, so several navigation landmarks on a page stay
 * distinct: exactly one of `aria-label` or `aria-labelledby` is required, and
 * an unnamed Navigation fails type-checking (TS-08, D8).
 */
export type NavigationProps =
  NavigationAriaLabelProps | NavigationAriaLabelledByProps;

export interface GetNavigationPropsOptions {
  children: React.ReactNode;
  htmlAttributes: Omit<NavigationProps, 'children' | 'currentPath' | 'ref'>;
}

export interface GetNavigationPropsReturn {
  /** The children, without `null`, `undefined` or booleans, each with its `<li>`'s key. */
  items: { child: React.ReactNode; key: string }[];
  /** Each `<li>`'s props. */
  listItemProps: React.ComponentPropsWithoutRef<'li'>;
  /** The `<ul>`'s props. */
  listProps: React.ComponentPropsWithoutRef<'ul'>;
  /** The `<nav>`'s finished props. */
  navProps: React.ComponentPropsWithoutRef<'nav'>;
}

/** What Navigation shares with its items: the current path (D2, D22). */
export interface UseNavigationContextReturn {
  currentPath: string;
}

/**
 * The finished props the item's root receives: the derived `aria-current`, the
 * classes, `href`, the consumer's attributes, the consumer's ref, and the
 * label `<span>` as children (D12, D23).
 */
export type NavigationItemAsProps = React.ComponentPropsWithRef<'a'> & {
  children: React.ReactNode;
  href: string;
};

type NavigationItemHTMLAttributes = SanitizedHTMLAttributes<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  'aria-current' | 'aria-disabled' | 'children' | 'href'
>;

export interface NavigationItemProps extends WithChildren<NavigationItemHTMLAttributes> {
  /**
   * What the root renders as: the item's own `<a>`, or a component such as the
   * app's router link. A component must render an `<a href>` that receives
   * every prop, and be declared once at module level (D23).
   */
  as?: 'a' | React.ComponentType<NavigationItemAsProps>;
  /** The page the link goes to. Only a root-relative path can be current (D13). */
  href: string;
  ref?: React.Ref<HTMLAnchorElement>;
}

export interface UseNavigationItemOptions {
  href: string;
  htmlAttributes: Omit<NavigationItemProps, 'as' | 'children' | 'href' | 'ref'>;
}

export interface UseNavigationItemReturn {
  /** The root's finished props, with the derived `aria-current` set last (D13). */
  anchorProps: React.ComponentPropsWithoutRef<'a'>;
  /** The label `<span>`'s props. */
  labelProps: React.ComponentPropsWithoutRef<'span'>;
}
