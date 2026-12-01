import type { Size } from '@package-types/common';

import type { IconButtonProps } from './IconButton.types';

/** The props IconButton destructures, so none reach `htmlAttributes` (D2, D9). */
type IconButtonOwnProps =
  | 'aria-disabled'
  | 'disabled'
  | 'icon'
  | 'intent'
  | 'isDisabled'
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

/** Omits from each member of the union, so `aria-label` and `aria-labelledby` keep their pairing. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

export interface UseIconButtonOptions {
  ariaDisabled?: IconButtonProps['aria-disabled'];
  buttonRef?: IconButtonProps['ref'];
  disabled?: IconButtonProps['disabled'];
  htmlAttributes: DistributiveOmit<IconButtonProps, IconButtonOwnProps>;
  intent: NonNullable<IconButtonProps['intent']>;
  isDisabled?: IconButtonProps['isDisabled'];
  onClick?: IconButtonProps['onClick'];
  onClickCapture?: IconButtonProps['onClickCapture'];
  onDoubleClick?: IconButtonProps['onDoubleClick'];
  onMouseDown?: IconButtonProps['onMouseDown'];
  onMouseUp?: IconButtonProps['onMouseUp'];
  onPointerDown?: IconButtonProps['onPointerDown'];
  onPointerUp?: IconButtonProps['onPointerUp'];
  size: NonNullable<IconButtonProps['size']>;
  variant: NonNullable<IconButtonProps['variant']>;
}

export interface UseIconButtonReturn {
  buttonProps: React.ComponentPropsWithRef<'button'>;
  /** The Icon's size, which steps with the button's (D5). */
  iconProps: { size: Size };
}
