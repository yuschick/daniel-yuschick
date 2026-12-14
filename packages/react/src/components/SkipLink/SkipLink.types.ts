import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Intent, Size, Variant } from '@package-types/common';

import type { AnchorProps } from '../Anchor';

/**
 * The native attributes the link accepts. The ones left out would take it out
 * of reach, rename it, or stop it going to a place on this page (D8).
 */
type SkipLinkAnchorAndHTMLAttributes = SanitizedHTMLAttributes<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  | 'aria-disabled'
  | 'aria-hidden'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'download'
  | 'hidden'
  | 'href'
  | 'role'
  | 'tabIndex'
  | 'target'
>;

export interface SkipLinkProps extends SkipLinkAnchorAndHTMLAttributes {
  /**
   * What the link renders as: Anchor's own `<a>`, or a component such as the
   * app's router link, with the same requirements as on Anchor (D7).
   */
  as?: AnchorProps['as'];
  /** The label, in plain text, which is also the accessible name. */
  children?: string;
  /** The fragment of the page's main content. Its target needs the matching `id` (D9). */
  href?: string;
  ref?: React.Ref<HTMLAnchorElement>;
}

type SkipLinkOwnProps = 'as' | 'children' | 'href' | 'ref';

export interface GetSkipLinkPropsOptions {
  anchorAndHTMLAttributes: Omit<SkipLinkProps, SkipLinkOwnProps>;
  href: string;
}

/** What SkipLink decides about the Anchor it renders (D1). */
interface SkipLinkAnchorProps {
  href: string;
  intent: Extract<Intent, 'brand'>;
  size: Extract<Size, 's'>;
  variant: Extract<Variant, 'filled'>;
}

export interface GetSkipLinkPropsReturn {
  /** The Anchor's finished props, except `as`, `ref` and `children`. */
  anchorProps: SkipLinkAnchorProps &
    GetSkipLinkPropsOptions['anchorAndHTMLAttributes'];
  /** The class of the root `<div>`, which hides and places the link. */
  rootProps: React.ComponentPropsWithoutRef<'div'>;
}
