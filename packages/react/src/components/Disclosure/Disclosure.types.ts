import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

import type { UseDisclosureReturn } from './useDisclosure';

/**
 * The native attributes the `<details>` accepts. The state owns `open`, and
 * `name` would let one Disclosure close another. A role or a tab stop would
 * break the native semantics, and a name here wouldn't reach the summary,
 * which is the control (TS-01, D9, D10).
 */
export type DisclosureHTMLAttributes = SanitizedHTMLAttributes<
  React.DetailsHTMLAttributes<HTMLDetailsElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'name'
  | 'open'
  | 'role'
  | 'tabIndex'
>;

interface DisclosureBaseProps extends DisclosureHTMLAttributes {
  /** What the panel holds: any elements. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDetailsElement>;
  /**
   * The summary's accessible name, for a label that repeats on the page. It
   * has to contain `summaryText`, and best starts with it, as in "TL;DR: Posti".
   */
  summaryAriaLabel?: string;
  /** The visible label, which names the summary. Plain text, never empty. */
  summaryText: string;
}

interface DisclosureControlledProps {
  defaultIsOpen?: never;
  /** Whether the panel is open, controlled. */
  isOpen: boolean;
  /** Called with the next open state whenever the panel opens or closes. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface DisclosureUncontrolledProps {
  /** Whether the panel starts open, uncontrolled. */
  defaultIsOpen?: boolean;
  isOpen?: never;
  /** Called with the next open state whenever the panel opens or closes. */
  onIsOpenChange?: (isOpen: boolean) => void;
  store?: never;
}

interface DisclosureStoreProps {
  defaultIsOpen?: never;
  isOpen?: never;
  /** Pass `onIsOpenChange` to `useDisclosure` instead, so the store alone owns the state (RX-09). */
  onIsOpenChange?: never;
  /** A store from `useDisclosure`, which takes precedence over local state (RX-09, D1). */
  store: UseDisclosureReturn;
}

/**
 * The state variants: controlled, uncontrolled or a store, never two at once
 * (RX-07, RX-09, TS-08, D1).
 */
export type DisclosureProps = DisclosureBaseProps &
  (
    | DisclosureControlledProps
    | DisclosureUncontrolledProps
    | DisclosureStoreProps
  );
