'use client';

import { useEventCallback } from '@package-hooks/useEventCallback';
import { useMergeRefs } from '@package-hooks/useMergeRefs';
import { useScrollLock } from '@package-hooks/useScrollLock';
import { useIsomorphicLayoutEffect } from '@package-internal/hooks/useIsomorphicLayoutEffect';
import { useResolvedId } from '@package-internal/hooks/useResolvedId';
import { cx } from '@package-internal/utils/cx';
import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { useEffect, useRef, useState } from 'react';

import styles from './Drawer.module.css';
import type { DrawerMode, DrawerProps } from './Drawer.types';
import type { UseDrawerReturn } from './useDrawer';

/** The props Drawer destructures, so none reach `htmlAttributes`. */
type DrawerOwnProps =
  | 'aria-label'
  | 'children'
  | 'defaultIsOpen'
  | 'htmlTitle'
  | 'isOpen'
  | 'mode'
  | 'onIsOpenChange'
  | 'placement'
  | 'ref'
  | 'renderInRef'
  | 'store'
  | 'title';

/** Omits from each member of the union, so its variants keep their pairing. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

export interface UseDrawerElementOptions {
  ariaLabel?: string;
  externalRef?: DrawerProps['ref'];
  htmlAttributes: DistributiveOmit<DrawerProps, DrawerOwnProps>;
  htmlTitle?: string;
  mode: DrawerMode;
  placement: NonNullable<DrawerProps['placement']>;
  renderInRef?: DrawerProps['renderInRef'];
  /** The active store: the consumer's, or Drawer's local one (RX-09). */
  store: UseDrawerReturn;
  title?: string;
}

// A callback ref, which both a `<dialog>` and an `<aside>` accept.
type DrawerRootProps = React.DialogHTMLAttributes<HTMLElement> & {
  ref: React.RefCallback<HTMLElement> | null;
};

export interface UseDrawerElementReturn {
  closeButtonProps: {
    onClick: () => void;
    ref: React.RefObject<HTMLButtonElement | null>;
  };
  contentProps: { className: string | undefined };
  headerProps: { className: string | undefined };
  headingProps: { id: string };
  /** `null` on the server and on the first client render, so neither renders a drawer (RX-14). */
  portalTarget: HTMLElement | null;
  rootProps: DrawerRootProps;
  titleProps: { className: string | undefined };
  /** The title to render, or `null` when it's missing, empty or only whitespace (D30). */
  titleText: string | null;
}

/**
 * A `temporary` root, read from the element and not `instanceof`, which fails
 * for a root rendered into another frame's document.
 */
function isDialog(element: HTMLElement): element is HTMLDialogElement {
  return element.localName === 'dialog';
}

/**
 * Whether a pointer event on the root landed outside its box, which is where a
 * click on the `::backdrop` lands, since it's dispatched at the `<dialog>`.
 */
function isOutsideRoot(
  event: React.MouseEvent<HTMLElement> | React.PointerEvent<HTMLElement>,
) {
  if (event.target !== event.currentTarget) {
    return false;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

/**
 * Hides a `persistent` drawer and returns focus to its opener, but only when
 * focus is on the body or inside the drawer as it closes, so closing it from
 * the page never moves focus (D25). Focus is read before `hidePopover()`,
 * which can move it.
 */
function hidePersistentDrawer({
  element,
  restoreTargetRef,
}: {
  element: HTMLElement;
  restoreTargetRef: React.RefObject<HTMLElement | null>;
}) {
  const { activeElement } = document;
  const isFocusInside =
    activeElement === null ||
    activeElement === document.body ||
    element.contains(activeElement);
  const restoreTarget = restoreTargetRef.current;
  restoreTargetRef.current = null;

  element.hidePopover();

  if (isFocusInside && restoreTarget && document.contains(restoreTarget)) {
    restoreTarget.focus();
  }
}

/**
 * The root element, portal target, open and close effects, and the focus,
 * scroll and dismissal logic of a Drawer. Internal: not exported from `index.ts`.
 *
 * @param options - The resolved props, the active store and the remaining attributes.
 * @returns The props for each part Drawer renders, and where it renders them.
 */
export function useDrawerElement({
  ariaLabel,
  externalRef,
  htmlAttributes,
  htmlTitle,
  mode,
  placement,
  renderInRef,
  store,
  title,
}: UseDrawerElementOptions): UseDrawerElementReturn {
  const { isOpen, setIsOpen } = store;
  const rootRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const mergedRootRef = useMergeRefs([externalRef, rootRef]);
  const headingId = useResolvedId();
  const { lock, unlock } = useScrollLock();

  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  // Bumped by a close the browser made itself, so the sync effect reopens a
  // drawer whose `isOpen` is still true.
  const [browserCloseCount, setBrowserCloseCount] = useState(0);
  // Counts Drawer's own `close()` calls whose `close` event hasn't fired yet.
  // Each event fires after its call returns, and a slow browser can run a
  // reopen and a second close first, so a count, not a flag, keeps every one
  // of them from echoing to the callback.
  const pendingOwnClosesRef = useRef(0);
  const isPressOutsideRef = useRef(false);
  const restoreTargetRef = useRef<HTMLElement | null>(null);
  // A drawer open on the first render doesn't take focus from the page (D28).
  const isInitiallyOpenRef = useRef(isOpen);

  const trimmedTitle = title?.trim() ?? '';
  const titleText = trimmedTitle === '' ? null : (title ?? null);

  // The portal target is only read on the client, after the first render (RX-14, D26).
  useEffect(() => {
    if (renderInRef && !renderInRef.current) {
      logger.warn({
        message:
          '`renderInRef.current` is null, so the drawer renders into `document.body`.',
        scope: 'Drawer',
      });
    }
    setPortalTarget(renderInRef?.current ?? document.body);
  }, [renderInRef]);

  // Runs before React removes the root, on unmount and when `mode` swaps the
  // element, so the old root closes or hides without calling the callback,
  // and focus restores by the same rules as a normal close.
  useIsomorphicLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) {
      return;
    }
    pendingOwnClosesRef.current = 0;

    return () => {
      if (isDialog(element)) {
        if (element.open) {
          pendingOwnClosesRef.current += 1;
          element.close();
        }
        return;
      }
      if (element.matches(':popover-open')) {
        hidePersistentDrawer({ element, restoreTargetRef });
      }
    };
  }, [mode, portalTarget]);

  // The DOM follows `isOpen` alone (D1, D24).
  useEffect(() => {
    const element = rootRef.current;
    if (!element) {
      return;
    }
    const isInitiallyOpen = isInitiallyOpenRef.current;
    isInitiallyOpenRef.current = false;

    if (isDialog(element)) {
      if (isOpen && !element.open) {
        element.showModal();
      } else if (!isOpen && element.open) {
        pendingOwnClosesRef.current += 1;
        element.close();
      }
      return;
    }

    const isShown = element.matches(':popover-open');
    if (isOpen && !isShown) {
      const { activeElement } = document;
      restoreTargetRef.current =
        activeElement instanceof HTMLElement && activeElement !== document.body
          ? activeElement
          : null;
      element.showPopover();
      if (!isInitiallyOpen) {
        closeButtonRef.current?.focus();
      }
    } else if (!isOpen && isShown) {
      hidePersistentDrawer({ element, restoreTargetRef });
    }
  }, [browserCloseCount, isOpen, mode, portalTarget]);

  // Only a modal drawer locks page scroll (D9).
  useEffect(() => {
    if (mode !== 'temporary' || !isOpen || !portalTarget) {
      return;
    }
    lock();
    return () => {
      unlock();
    };
  }, [isOpen, lock, mode, portalTarget, unlock]);

  // Any other close request on a modal fires `cancel`, which Drawer turns
  // into a request; Escape itself is handled on `keydown` (D8, D33).
  const handleCancel = (event: React.SyntheticEvent<HTMLElement>) => {
    event.preventDefault();
    setIsOpen(false);
  };

  // These read refs, so they're stable event callbacks, never called in render.
  const handleClose = useEventCallback(() => {
    if (pendingOwnClosesRef.current > 0) {
      pendingOwnClosesRef.current -= 1;
      return;
    }
    setIsOpen(false);
    setBrowserCloseCount((count) => count + 1);
  });

  // A press that begins inside the drawer, such as a text selection dragged
  // out, never dismisses it.
  const handlePointerDown = useEventCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      isPressOutsideRef.current = isOutsideRoot(event);
    },
  );

  const handleClick = useEventCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      const isPressOutside = isPressOutsideRef.current;
      isPressOutsideRef.current = false;
      if (mode === 'temporary' && isPressOutside && isOutsideRoot(event)) {
        setIsOpen(false);
      }
    },
  );

  // Escape closes either mode from inside, unless a child already handled it.
  // In a modal, `preventDefault()` also stops the native `cancel` (D23, D27, D33).
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented) {
      return;
    }
    if (mode === 'temporary') {
      event.preventDefault();
    }
    setIsOpen(false);
  };

  const handleCloseButtonClick = () => {
    setIsOpen(false);
  };

  const internalProps = {
    ref: mergedRootRef,
    'aria-label': titleText === null ? ariaLabel : undefined,
    'aria-labelledby': titleText === null ? undefined : headingId,
    className: cx(
      styles.drawer,
      styles[`mode-${mode}`],
      styles[`placement-${placement}`],
    ),
    onCancel: handleCancel,
    onClick: handleClick,
    onClose: handleClose,
    onKeyDown: handleKeyDown,
    onPointerDown: handlePointerDown,
    popover: mode === 'persistent' ? 'manual' : undefined,
    title: htmlTitle,
  } satisfies DrawerRootProps;

  return {
    closeButtonProps: { onClick: handleCloseButtonClick, ref: closeButtonRef },
    contentProps: { className: styles.content },
    headerProps: { className: styles.header },
    headingProps: { id: headingId },
    portalTarget,
    rootProps: mergeProps(internalProps, htmlAttributes),
    titleProps: { className: styles.title },
    titleText,
  };
}
