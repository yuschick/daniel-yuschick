import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Placement } from '@package-types/common';

import type { UsePopoverReturn } from './usePopover';

/**
 * The native attributes the `display: contents` root accepts. It has no role,
 * so it can't be named, given a role or made a focus stop, and `className`
 * and `style` are removed so it can't be given a box (TS-01, D23).
 */
type PopoverHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLDivElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

/**
 * The native attributes the panel accepts. Its `id` and `popover` connect it
 * to the trigger, so the consumer can't set them, and a generic `<div>` can't
 * be named or given a role (TS-01, D8, D12).
 */
type PopoverContentHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLDivElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'hidden'
  | 'id'
  | 'popover'
  | 'role'
  | 'tabIndex'
>;

interface PopoverBaseProps extends PopoverHTMLAttributes {
  /** One `Popover.Trigger`, then one `Popover.Content`. */
  children: React.ReactNode;
  /** Where the panel sits against the trigger. `left` and `right` are the inline start and end. */
  placement?: Placement;
  ref?: React.Ref<HTMLDivElement>;
}

interface PopoverControlledProps {
  defaultIsOpen?: never;
  /** Whether the panel is open, controlled. */
  isOpen: boolean;
  /** Called with the next open state whenever the panel opens or closes. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface PopoverUncontrolledProps {
  /** Whether the panel starts open, uncontrolled. */
  defaultIsOpen?: boolean;
  isOpen?: never;
  /** Called with the next open state whenever the panel opens or closes. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface PopoverStoreProps {
  defaultIsOpen?: never;
  isOpen?: never;
  /** Pass `onIsOpenChange` to `usePopover` instead, so the store alone owns the state (RX-09). */
  onIsOpenChange?: never;
  /** A store from `usePopover`, which takes precedence over local state (RX-09, D3). */
  store: UsePopoverReturn;
}

/**
 * The state variants: controlled, uncontrolled or a store, never two at once
 * (RX-07, RX-09, TS-08, D3).
 */
export type PopoverProps = PopoverBaseProps &
  (PopoverControlledProps | PopoverUncontrolledProps | PopoverStoreProps);

/** What `Popover.Trigger` passes to `render`, for the returned `<button>` to spread (D2, D26). */
export interface PopoverTriggerRenderProps {
  /** The panel's id, which makes the button its native invoker. */
  popoverTarget: string;
}

/** The trigger's state, for a glyph swap (D13). */
export interface PopoverTriggerState {
  /** Whether the panel is actually shown. `false` on the server and the first render. */
  isOpen: boolean;
}

export interface PopoverTriggerProps {
  /** Returns the trigger: a `<button>` that spreads every prop it's given, such as an IconButton. */
  render: (
    props: PopoverTriggerRenderProps,
    state: PopoverTriggerState,
  ) => React.ReactElement;
}

export interface PopoverContentProps extends PopoverContentHTMLAttributes {
  /** The panel's content, such as a Navigation. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

/** What the root shares with its parts, returned by `usePopoverContext` (D27, TS-05). */
export interface UsePopoverContextReturn {
  /** The panel's id, from `useResolvedId()` (D12). */
  id: string;
  /** Whether the panel is actually shown, from its `toggle` events (D13, D27). */
  isShown: boolean;
  placement: Placement;
  setIsShown: (isShown: boolean) => void;
  /** The active store: the consumer's, or the root's local one (RX-09). */
  store: UsePopoverReturn;
}
