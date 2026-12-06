'use client';

import { usePopoverContext } from './Popover';
import type { PopoverTriggerProps } from './Popover.types';

/**
 * Renders the consumer's trigger with the panel's id as `popoverTarget`, so
 * the button opens and closes the panel natively, and the shown state for a
 * glyph swap (D2, D13, D26). It adds no wrapper.
 */
export const PopoverTrigger = function PopoverTrigger({
  render,
}: PopoverTriggerProps) {
  const { id, isShown } = usePopoverContext('Popover.Trigger');

  return render({ popoverTarget: id }, { isOpen: isShown });
};
