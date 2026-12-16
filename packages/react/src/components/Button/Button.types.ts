import type {
  SanitizedHTMLAttributes,
  WithChildren,
} from '@package-internal/types/type-helpers';
import type { Intent, Size, Variant } from '@package-types/common';

import type { IconComponent } from '@dy/icons/react';

/**
 * Button alone sets `aria-busy`, from `isPending`, so it's left out of the
 * native attributes (D83).
 */
interface ButtonBaseProps extends WithChildren<
  SanitizedHTMLAttributes<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'aria-busy'
  >
> {
  /** The meaning of the action. */
  intent?: Extract<Intent, 'brand' | 'strong' | 'subtle'>;
  /** Makes the button inoperable while it stays focusable and announced. */
  isDisabled?: boolean;
  /** Shows that the action is in progress, and makes the button inoperable while it stays focusable and announced. */
  isPending?: boolean;
  /**
   * The label shown while pending, such as "Sending…", which also names the
   * button then. The button stays as wide as the wider of it and `children`, so
   * set it on every button that can pend (D79, D80).
   */
  pendingText?: string;
  ref?: React.Ref<HTMLButtonElement>;
  /** The scale of the button's dimensions. */
  size?: Extract<Size, 's' | 'm' | 'l'>;
  /** The visual style, and with it the button's priority within a screen region. */
  variant?: Extract<Variant, 'filled' | 'outlined' | 'ghost'>;
}

interface ButtonLeadingIconProps extends ButtonBaseProps {
  /** A decorative icon before the label, such as `ChevronDownIcon` from `@dy/icons/react`. */
  iconLeading?: IconComponent;
  /** A decorative icon after the label. A button has at most one icon. */
  iconTrailing?: never;
}

interface ButtonTrailingIconProps extends ButtonBaseProps {
  /** A decorative icon before the label. A button has at most one icon. */
  iconLeading?: never;
  /** A decorative icon after the label, such as `ArrowRightIcon` from `@dy/icons/react`. */
  iconTrailing?: IconComponent;
}

/** A button has at most one icon, so setting both icon props fails type-checking (TS-08, D37). */
export type ButtonProps = ButtonLeadingIconProps | ButtonTrailingIconProps;

/** Internal: Button's own indicator takes only the class `useButton` resolves (D70, D75). */
export type PendingIndicatorProps = Pick<
  React.ComponentPropsWithoutRef<'svg'>,
  'className'
>;
