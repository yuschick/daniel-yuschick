'use client';

import { useMergeRefs } from '@package-hooks/useMergeRefs';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';
import type { Placement } from '@package-types/common';
import { useEffect, useRef } from 'react';

import styles from './Popover.module.css';
import type { PopoverContentProps } from './Popover.types';
import type { UsePopoverReturn } from './usePopover';

export interface UsePopoverContentOptions {
  externalRef?: React.Ref<HTMLDivElement>;
  htmlAttributes: Omit<PopoverContentProps, 'children' | 'ref'>;
  /** The panel's id, which the trigger targets (D12). */
  id: string;
  /** Whether the panel is actually shown (D27). */
  isShown: boolean;
  placement: Placement;
  setIsShown: (isShown: boolean) => void;
  /** The active store: the consumer's, or the root's local one (RX-09). */
  store: UsePopoverReturn;
}

export interface UsePopoverContentReturn {
  panelProps: React.ComponentPropsWithRef<'div'>;
}

/**
 * The trigger that targets the panel, found in effects and listeners only, so
 * no ref passes through `render` (D26).
 */
function findTrigger(id: string): HTMLElement | null {
  const trigger = document.querySelector(`[popovertarget="${CSS.escape(id)}"]`);
  return trigger instanceof HTMLElement ? trigger : null;
}

/** Whether a `beforetoggle` or `toggle` event opens the panel. */
const isOpening = (event: Event) =>
  'newState' in event && event.newState === 'open';

/**
 * The panel's props, the effect that keeps it in step with the state, and
 * the listeners that take native changes into the state and return focus to
 * the trigger. Internal: not exported from `index.ts`.
 *
 * @param options - The panel's id, placement, attributes and ref, the active store, and the shown state.
 * @returns The props for the panel's `<div>`.
 */
export function usePopoverContent({
  externalRef,
  htmlAttributes,
  id,
  isShown,
  placement,
  setIsShown,
  store,
}: UsePopoverContentOptions): UsePopoverContentReturn {
  const { isOpen, setIsOpen } = store;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergeRefs([externalRef, panelRef]);
  // What the listeners record on `beforetoggle`, for the `toggle` after it (D30).
  const openerRef = useRef<Element | null>(null);
  const wasFocusInsideRef = useRef(false);
  // Set when the listener effect adopts a panel that's already open, so the
  // show and hide effect in the same commit doesn't close it (D32).
  const isAdoptingRef = useRef(false);

  // Native opens and closes reach the state, and focus that was inside the
  // panel when it closed returns to the trigger (D13, D25, D30). Declared
  // first, so it listens before the effect below can show a panel that
  // starts open.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }

    const handleBeforeToggle = (event: Event) => {
      if (isOpening(event)) {
        openerRef.current = document.activeElement;
      } else {
        wasFocusInsideRef.current = panel.contains(document.activeElement);
      }
    };

    const handleToggle = (event: Event) => {
      const nextIsShown = isOpening(event);
      setIsShown(nextIsShown);
      setIsOpen(nextIsShown);
      if (nextIsShown || !wasFocusInsideRef.current) {
        return;
      }
      wasFocusInsideRef.current = false;
      // Focus moves only from where the browser left it: the body, or the
      // element focused when the panel opened. Anywhere else, the user put it.
      const { activeElement } = document;
      if (
        activeElement === null ||
        activeElement === document.body ||
        activeElement === openerRef.current
      ) {
        findTrigger(id)?.focus();
      }
    };

    panel.addEventListener('beforetoggle', handleBeforeToggle);
    panel.addEventListener('toggle', handleToggle);

    // A click on the trigger before hydration opens the panel natively, before
    // these listeners exist. The state adopts it rather than closing it, and
    // a controlled parent decides through `onIsOpenChange` (D7, D27, D32).
    if (panel.matches(':popover-open')) {
      isAdoptingRef.current = true;
      setIsShown(true);
      setIsOpen(true);
    }

    return () => {
      panel.removeEventListener('beforetoggle', handleBeforeToggle);
      panel.removeEventListener('toggle', handleToggle);
    };
  }, [id, setIsOpen, setIsShown]);

  // The panel follows `isOpen`. It re-runs on `isShown` too, so a native
  // change a controlled parent doesn't accept is put back (D3, D27).
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }
    // `isOpen` is still the first render's here; the adopted state arrives
    // on the next render, which this effect follows as usual (D32).
    if (isAdoptingRef.current) {
      isAdoptingRef.current = false;
      return;
    }
    const isPanelOpen = panel.matches(':popover-open');
    if (isOpen && !isPanelOpen) {
      // The trigger as the source keeps it the anchor (D7). Without one, the
      // panel opens unanchored.
      const trigger = findTrigger(id);
      if (trigger) {
        panel.showPopover({ source: trigger });
      } else {
        panel.showPopover();
      }
    } else if (!isOpen && isPanelOpen) {
      panel.hidePopover();
    }
  }, [id, isOpen, isShown]);

  const internalProps = {
    ref: mergedRef,
    className: cx(styles.panel, styles[`placement-${placement}`]),
    id,
    popover: 'auto',
  } satisfies React.ComponentPropsWithRef<'div'>;

  return { panelProps: mergeProps(internalProps, htmlAttributes) };
}
