import { useEffect } from 'react';

import type { UsePopoverReturn } from '@dy/react';

/**
 * Closes the menu once its wrapper stops being displayed. Above the header's
 * collapse width the menu is `display: none`, but a native popover stays
 * open there and would reappear, still open, when the header narrows again.
 * A box that isn't rendered measures 0 × 0, so a ResizeObserver sees the
 * change whichever ancestor hid it. Unmounting needs nothing: removing an
 * open popover from the document closes it.
 *
 * @param element - The menu's wrapper, or `null` before it mounts.
 * @param store - The menu's Popover store.
 */
export function useCloseWhenHidden(
  element: HTMLElement | null,
  store: UsePopoverReturn,
): void {
  const { close, isOpen } = store;

  useEffect(() => {
    if (!element || !isOpen) {
      return undefined;
    }

    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0];

      if (box && box.inlineSize === 0 && box.blockSize === 0) {
        close();
      }
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [close, element, isOpen]);
}
