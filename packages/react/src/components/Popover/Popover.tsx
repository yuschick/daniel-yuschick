'use client';

import { useResolvedId } from '@package-internal/hooks/useResolvedId';
import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  use,
  useMemo,
  useState,
} from 'react';

import styles from './Popover.module.css';
import type { UsePopoverContextReturn, PopoverProps } from './Popover.types';
import { PopoverContent } from './PopoverContent';
import { PopoverTrigger } from './PopoverTrigger';
import { usePopover } from './usePopover';

const SCOPE = 'Popover';

/** What the root shares with `Popover.Trigger` and `Popover.Content` (D1, D27). */
export const PopoverContext = createContext<UsePopoverContextReturn | null>(
  null,
);

/**
 * The root's Context, for a part. Without the root a part has no id to
 * connect and no state, so it throws (D20).
 *
 * @param part - The part's name, for the error.
 * @returns The root's Context value.
 */
export function usePopoverContext(part: string): UsePopoverContextReturn {
  const context = use(PopoverContext);
  if (!context) {
    throw new Error(`${part} must be rendered inside a Popover.`);
  }
  return context;
}

/** Names a child that isn't a part, for the error message. */
function describeChild(child: React.ReactNode): string {
  if (typeof child === 'string') {
    return `the text "${child}"`;
  }
  if (typeof child === 'number' || typeof child === 'bigint') {
    return `the number ${String(child)}`;
  }
  if (!isValidElement(child)) {
    return 'a value that isn’t an element';
  }
  if (child.type === Fragment) {
    return 'a Fragment';
  }
  if (typeof child.type === 'string') {
    return `<${child.type}>`;
  }
  return typeof child.type === 'function' && child.type.name
    ? `<${child.type.name}>`
    : 'an element';
}

/**
 * Validates Popover's children (RX-08, D24): one `Popover.Trigger`, then one
 * `Popover.Content`, and nothing else, because the panel must follow its
 * trigger. `null`, `undefined` and booleans are skipped. Each problem goes
 * through `logger.error`, which throws in development and does nothing in
 * production.
 */
function validateChildren(children: React.ReactNode) {
  // Built here, not at module level: the parts import this module, so they
  // aren't initialized yet when it first runs.
  const parts = [
    { component: PopoverTrigger, name: 'Popover.Trigger' },
    { component: PopoverContent, name: 'Popover.Content' },
  ];
  let nextIndex = 0;

  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    const index = isValidElement(child)
      ? parts.findIndex(({ component }) => component === child.type)
      : -1;
    const part = parts[index];
    if (!part) {
      logger.error({
        message: `Popover accepts only Popover.Trigger, then Popover.Content, as direct children, but found ${describeChild(child)}.`,
        scope: SCOPE,
      });
      return;
    }
    if (index !== nextIndex) {
      logger.error({
        message: `Popover takes one Popover.Trigger, then one Popover.Content, but found ${part.name} out of place.`,
        scope: SCOPE,
      });
      return;
    }
    nextIndex += 1;
  });

  const missingPart = parts[nextIndex];
  if (missingPart) {
    logger.error({
      message: `Popover needs one Popover.Trigger, then one Popover.Content, but ${missingPart.name} is missing.`,
      scope: SCOPE,
    });
  }
}

export const Popover = function Popover({
  ref: externalRef,
  children,
  defaultIsOpen = false,
  // isOpen, onIsOpenChange and store are unset by default: the state is the
  // root's own, uncontrolled (RX-07, RX-09).
  isOpen,
  onIsOpenChange,
  placement = 'bottom-start',
  store,
  ...htmlAttributes
}: PopoverProps) {
  validateChildren(children);

  const localStore = usePopover(
    isOpen === undefined
      ? { defaultIsOpen, onIsOpenChange }
      : { isOpen, onIsOpenChange },
  );
  const activeStore = store ?? localStore;
  const id = useResolvedId();
  // Whether the panel is actually shown, which starts `false` on the server
  // and the first render even when it starts open (D13, D27).
  const [isShown, setIsShown] = useState(false);

  const context = useMemo(
    () => ({ id, isShown, placement, setIsShown, store: activeStore }),
    [activeStore, id, isShown, placement],
  );

  const internalProps = {
    className: styles.root,
  } satisfies React.ComponentPropsWithRef<'div'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  // The ref goes straight to the element, as Card's does: passing it through
  // `mergeProps` during render trips `react-hooks/refs`.
  return (
    <PopoverContext value={context}>
      <div ref={externalRef} {...mergedProps}>
        {children}
      </div>
    </PopoverContext>
  );
};

// The parts are static properties, so consumers write Popover.Trigger and
// Popover.Content (FS-04, D1).
Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;
