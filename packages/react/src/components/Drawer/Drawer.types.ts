import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Placement } from '@package-types/common';

import type { UseDrawerReturn } from './useDrawer';

/** How the drawer relates to the page: a modal dialog, or a panel over an interactive page (D1, D3). */
export const DRAWER_MODES = [
  'persistent',
  'temporary',
] as const satisfies readonly string[];
export type DrawerMode = (typeof DRAWER_MODES)[number];

/**
 * The native attributes Drawer owns, so its name, modal semantics, popover
 * mode, tab order and display rules can't be contradicted (TS-01, D6).
 * `title` is re-exposed as `htmlTitle`. `onCancel` and `onClose` are dialog
 * attributes, which `React.HTMLAttributes` doesn't hold, so the close handling
 * can't be contradicted either.
 */
type DrawerOwnedAttributes =
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-modal'
  | 'children'
  | 'hidden'
  | 'popover'
  | 'role'
  | 'tabIndex'
  | 'title';

interface DrawerBaseProps extends SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  DrawerOwnedAttributes
> {
  /** The drawer's content, such as a Navigation. */
  children: React.ReactNode;
  /** The native `title` attribute on the root, a tooltip only. It never names the drawer. */
  htmlTitle?: string;
  /** `temporary` is a modal dialog over a backdrop; `persistent` overlays an interactive page. */
  mode?: DrawerMode;
  /** The viewport edge the drawer is pinned to, as the inline start (`left`) or end (`right`). */
  placement?: Extract<Placement, 'left' | 'right'>;
  ref?: React.Ref<HTMLElement>;
  /** The portal target. Falls back to `document.body` when it isn't passed or its `current` is `null`. */
  renderInRef?: React.RefObject<HTMLElement | null>;
}

interface DrawerControlledProps {
  defaultIsOpen?: never;
  /** Whether the drawer is open, controlled. */
  isOpen: boolean;
  /** Called with the next open state whenever the drawer asks to change it. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface DrawerUncontrolledProps {
  /** Whether the drawer starts open, uncontrolled. */
  defaultIsOpen?: boolean;
  isOpen?: never;
  /** Called with the next open state whenever the drawer asks to change it. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface DrawerStoreProps {
  defaultIsOpen?: never;
  isOpen?: never;
  /** Pass `onIsOpenChange` to `useDrawer` instead, so the store alone owns the state (RX-09). */
  onIsOpenChange?: never;
  /** A store from `useDrawer`, which takes precedence over local state (RX-09, D16). */
  store: UseDrawerReturn;
}

interface DrawerTitleProps {
  /** The fallback name when `title` is empty or only whitespace (D30). */
  'aria-label'?: string;
  /** The drawer's visible heading, an `h2`, which names it. Empty or whitespace-only counts as no title. */
  title: string;
}

interface DrawerAriaLabelProps {
  /** The drawer's accessible name, required without a `title`. */
  'aria-label': string;
  title?: never;
}

/**
 * The state variants (controlled, uncontrolled or a store, RX-07, RX-09)
 * crossed with the naming variants (a `title`, or an `aria-label` alone), so
 * a drawer with no name fails type-checking (TS-08, A11Y-04, D6, D30).
 */
export type DrawerProps = DrawerBaseProps &
  (DrawerControlledProps | DrawerUncontrolledProps | DrawerStoreProps) &
  (DrawerTitleProps | DrawerAriaLabelProps);
