import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Intent, Size, Variant } from '@package-types/common';

import type { IconComponent } from '@dy/icons/react';

interface IconButtonBaseProps extends SanitizedHTMLAttributes<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'aria-labelledby' | 'children'
> {
  /** The decorative glyph, such as `XIcon` from `@dy/icons/react`. */
  icon: IconComponent;
  /** The meaning of the action. */
  intent?: Extract<Intent, 'brand' | 'strong' | 'subtle'>;
  /** Makes the button inoperable while it stays focusable and announced. */
  isDisabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
  /** The scale of the button's dimensions. */
  size?: Extract<Size, 's' | 'm' | 'l'>;
  /** The visual style, and with it the button's priority within a screen region. */
  variant?: Extract<Variant, 'filled' | 'outlined' | 'ghost'>;
}

interface IconButtonAriaLabelProps extends IconButtonBaseProps {
  /** The accessible name, describing the action rather than the glyph ("Close dialog", not "X"). */
  'aria-label': string;
  /** The id of an element whose text names the button. Can't be set with `aria-label`. */
  'aria-labelledby'?: never;
}

interface IconButtonAriaLabelledByProps extends IconButtonBaseProps {
  /** The accessible name. Can't be set with `aria-labelledby`. */
  'aria-label'?: never;
  /** The id of an element whose text names the button. */
  'aria-labelledby': string;
}

/**
 * An IconButton has no visible text, so exactly one of `aria-label` or
 * `aria-labelledby` is required, and an unnamed one fails type-checking
 * (A11Y-04, TS-08, D3).
 */
export type IconButtonProps =
  IconButtonAriaLabelProps | IconButtonAriaLabelledByProps;
