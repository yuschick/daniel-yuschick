import type { Size } from '@package-types/common';

import type { ButtonProps, PendingIndicatorProps } from './Button.types';

/** The props Button destructures, so none reach `htmlAttributes` (D15, D57). */
type ButtonOwnProps =
  | 'aria-disabled'
  | 'children'
  | 'disabled'
  | 'iconLeading'
  | 'iconTrailing'
  | 'intent'
  | 'isDisabled'
  | 'isPending'
  | 'onClick'
  | 'onClickCapture'
  | 'onDoubleClick'
  | 'onMouseDown'
  | 'onMouseUp'
  | 'onPointerDown'
  | 'onPointerUp'
  | 'ref'
  | 'size'
  | 'variant';

export interface UseButtonOptions {
  ariaDisabled?: ButtonProps['aria-disabled'];
  buttonRef?: ButtonProps['ref'];
  disabled?: ButtonProps['disabled'];
  htmlAttributes: Omit<ButtonProps, ButtonOwnProps>;
  intent: NonNullable<ButtonProps['intent']>;
  isDisabled?: ButtonProps['isDisabled'];
  isPending?: ButtonProps['isPending'];
  onClick?: ButtonProps['onClick'];
  onClickCapture?: ButtonProps['onClickCapture'];
  onDoubleClick?: ButtonProps['onDoubleClick'];
  onMouseDown?: ButtonProps['onMouseDown'];
  onMouseUp?: ButtonProps['onMouseUp'];
  onPointerDown?: ButtonProps['onPointerDown'];
  onPointerUp?: ButtonProps['onPointerUp'];
  size: NonNullable<ButtonProps['size']>;
  variant: NonNullable<ButtonProps['variant']>;
}

export interface UseButtonReturn {
  buttonProps: React.ComponentPropsWithRef<'button'>;
  /** The Icon's size, resolved from the button's (D38). */
  iconProps: { size: Size };
  labelProps: React.ComponentPropsWithoutRef<'span'>;
  /** The pending indicator's class. The button's size class sets its size (D75). */
  pendingIndicatorProps: PendingIndicatorProps;
}
