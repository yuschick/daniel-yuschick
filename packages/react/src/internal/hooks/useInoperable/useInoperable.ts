/**
 * @internal - This hook should not be exported outside of the library.
 * Makes a disabled or pending element inoperable without removing it from the
 * focus order or the accessibility tree (A11Y-05).
 *
 * Disabled resolves as `isDisabled ?? disabled ?? aria-disabled`, so the first
 * input that's set wins. The element gets `aria-disabled="true"`, never the
 * native `disabled` attribute.
 *
 * Pending is separate: it makes the element inoperable whatever the disabled
 * inputs resolve to, and adds `aria-busy="true"` and `data-pending="true"`. The
 * returned `isDisabled` still reports only disabled.
 *
 * While inoperable, `onClick` is wrapped to call `preventDefault` and
 * `stopPropagation` instead of the consumer's handler. Native Enter and Space
 * activation fire `click`, so this one guard also covers the keyboard. The other
 * activation-derived handlers are left out, with no wrapper, so focus on click
 * stays native. Every handler not passed in here is untouched, so tooltips and
 * other hover behavior still work.
 *
 * @param options - The three disabled inputs, `isPending` and the consumer's activation handlers.
 * @returns The resolved `isDisabled` and the `inoperableProps` to set on the element.
 */

import { useCallback } from 'react';

import type {
  UseInoperableOptions,
  UseInoperableReturn,
} from './useInoperable.types';

export function useInoperable<TElement extends Element = HTMLButtonElement>({
  ariaDisabled,
  disabled,
  isDisabled,
  isPending = false,
  onClick,
  onClickCapture,
  onDoubleClick,
  onMouseDown,
  onMouseUp,
  onPointerDown,
  onPointerUp,
}: UseInoperableOptions<TElement>): UseInoperableReturn<TElement> {
  const resolvedIsDisabled =
    isDisabled ??
    disabled ??
    (ariaDisabled === true || ariaDisabled === 'true');
  const isInoperable = resolvedIsDisabled || isPending;

  const handleClick = useCallback(
    (event: React.MouseEvent<TElement>) => {
      if (isInoperable) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    },
    [isInoperable, onClick],
  );

  return {
    inoperableProps: {
      'aria-busy': isPending ? 'true' : undefined,
      'aria-disabled': isInoperable ? 'true' : undefined,
      'data-pending': isPending ? 'true' : undefined,
      onClick: handleClick,
      onClickCapture: isInoperable ? undefined : onClickCapture,
      onDoubleClick: isInoperable ? undefined : onDoubleClick,
      onMouseDown: isInoperable ? undefined : onMouseDown,
      onMouseUp: isInoperable ? undefined : onMouseUp,
      onPointerDown: isInoperable ? undefined : onPointerDown,
      onPointerUp: isInoperable ? undefined : onPointerUp,
    },
    isDisabled: resolvedIsDisabled,
  };
}
