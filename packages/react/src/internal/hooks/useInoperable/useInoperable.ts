/**
 * @internal - This hook should not be exported outside of the library.
 * Resolves a disabled state and makes an element inoperable without removing
 * it from the focus order or the accessibility tree (A11Y-05).
 *
 * The state resolves as `isDisabled ?? disabled ?? aria-disabled`, so the first
 * input that's set wins. The element gets `aria-disabled="true"`, never the
 * native `disabled` attribute.
 *
 * While disabled, `onClick` is wrapped to call `preventDefault` and
 * `stopPropagation` instead of the consumer's handler. Native Enter and Space
 * activation fire `click`, so this one guard also covers the keyboard. The other
 * activation-derived handlers are left out, with no wrapper, so focus on click
 * stays native. Every handler not passed in here is untouched, so tooltips and
 * other hover behavior still work.
 *
 * @param options - The three disabled inputs and the consumer's activation handlers.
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

  const handleClick = useCallback(
    (event: React.MouseEvent<TElement>) => {
      if (resolvedIsDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    },
    [onClick, resolvedIsDisabled],
  );

  return {
    inoperableProps: {
      'aria-disabled': resolvedIsDisabled ? 'true' : undefined,
      onClick: handleClick,
      onClickCapture: resolvedIsDisabled ? undefined : onClickCapture,
      onDoubleClick: resolvedIsDisabled ? undefined : onDoubleClick,
      onMouseDown: resolvedIsDisabled ? undefined : onMouseDown,
      onMouseUp: resolvedIsDisabled ? undefined : onMouseUp,
      onPointerDown: resolvedIsDisabled ? undefined : onPointerDown,
      onPointerUp: resolvedIsDisabled ? undefined : onPointerUp,
    },
    isDisabled: resolvedIsDisabled,
  };
}
