'use client';

import { Icon } from '../Icon';
import type { IconButtonProps } from './IconButton.types';
import { useIconButton } from './useIconButton';

export const IconButton = function IconButton({
  ref: externalRef,
  intent = 'brand',
  size = 'm',
  variant = 'filled',
  icon,
  // Intentionally `undefined` by default, because `??` resolves them in order (RX-03, D2, D9).
  isDisabled,
  disabled,
  'aria-disabled': ariaDisabled,
  onClick,
  onClickCapture,
  onDoubleClick,
  onMouseDown,
  onMouseUp,
  onPointerDown,
  onPointerUp,
  ...htmlAttributes
}: IconButtonProps) {
  const { buttonProps, iconProps } = useIconButton({
    ariaDisabled,
    buttonRef: externalRef,
    disabled,
    htmlAttributes,
    intent,
    isDisabled,
    onClick,
    onClickCapture,
    onDoubleClick,
    onMouseDown,
    onMouseUp,
    onPointerDown,
    onPointerUp,
    size,
    variant,
  });

  return (
    /*
     ** The native HTML 'disabled' attribute is one of the rare cases where it does more harm than good.
     ** When using 'disabled' the element is not clickable, but it's also not focusable or readable by assistive technologies.
     ** Instead, we use aria-disabled and prevent click/press events manually.
     ** This way, disabled buttons can still be understood by assistive technologies while being non-operational.
     */
    <button
      // `buttonProps` already holds this value. It's repeated because the linter can't see into a spread.
      type={buttonProps.type}
      {...buttonProps}
    >
      {/* No `aria-label`, so the Icon hides itself and the button's name is its own (D1). */}
      <Icon icon={icon} {...iconProps} />
    </button>
  );
};
