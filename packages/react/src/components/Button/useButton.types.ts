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
  | 'pendingText'
  | 'ref'
  | 'size'
  | 'variant';

export interface UseButtonOptions {
  ariaDisabled?: ButtonProps['aria-disabled'];
  buttonRef?: ButtonProps['ref'];
  /** The label, which the pending layer repeats when `pendingText` is unset (D80). */
  children: ButtonProps['children'];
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
  pendingText?: ButtonProps['pendingText'];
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
  /** What the pending layer's label shows: `pendingText`, or `children` when it's unset or blank (D80). */
  pendingLabel: ButtonProps['children'];
  /**
   * The pending layer's classes, or `null` when the layer doesn't render: with
   * no `pendingText`, only while pending (D79, D80).
   */
  pendingLayerProps: React.ComponentPropsWithoutRef<'span'> | null;
  /** The resting layer's classes. `data-pending` hides it while pending (D79). */
  restingLayerProps: React.ComponentPropsWithoutRef<'span'>;
}
