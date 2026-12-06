'use client';

import { usePopoverContext } from './Popover';
import type { PopoverContentProps } from './Popover.types';
import { usePopoverContent } from './usePopoverContent';

/**
 * The panel: a native `popover="auto"` `<div>` holding its children directly,
 * placed against the trigger (D6, D8, D12).
 */
export const PopoverContent = function PopoverContent({
  ref: externalRef,
  children,
  ...htmlAttributes
}: PopoverContentProps) {
  const { id, isShown, placement, setIsShown, store } =
    usePopoverContext('Popover.Content');
  const { panelProps } = usePopoverContent({
    externalRef,
    htmlAttributes,
    id,
    isShown,
    placement,
    setIsShown,
    store,
  });

  return <div {...panelProps}>{children}</div>;
};
