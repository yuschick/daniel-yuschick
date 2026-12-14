import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Variant } from '@package-types/common';

import type { ButtonProps } from '../Button';

/**
 * The native attributes the button accepts. A copy never submits a form, its
 * name follows its visible label, and it's never disabled, so only the
 * component sets those (D8).
 */
type CopyButtonHTMLAttributes = SanitizedHTMLAttributes<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  | 'aria-disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'disabled'
  | 'type'
>;

export interface CopyButtonProps extends CopyButtonHTMLAttributes {
  /** The name at rest, for a label that repeats on the page, such as "Copy: TSX code 3". It starts with the visible label (2.5.3). */
  'aria-label'?: string;
  /** The visible action, such as "Copy alt text". */
  children: string;
  /** The name while the button shows "Copied", for a label that repeats on the page, such as "Copied: TSX code 3". It starts with "Copied" (2.5.3). */
  copiedAriaLabel?: string;
  ref?: React.Ref<HTMLButtonElement>;
  /** What's copied. */
  text: string;
  /** The visual style. Use `outlined` by itself, and `ghost` inside a container with a border of its own. */
  variant?: Extract<Variant, 'outlined' | 'ghost'>;
}

export interface UseCopyButtonOptions {
  ariaLabel?: CopyButtonProps['aria-label'];
  buttonAndHTMLAttributes: CopyButtonHTMLAttributes;
  copiedAriaLabel?: CopyButtonProps['copiedAriaLabel'];
  text: CopyButtonProps['text'];
  variant: NonNullable<CopyButtonProps['variant']>;
}

export interface UseCopyButtonReturn {
  /** The action label's props. It's hidden while copied. */
  actionLabelProps: React.ComponentPropsWithoutRef<'span'>;
  /** Everything the Button gets except `ref` and `children`. */
  buttonProps: Omit<ButtonProps, 'children' | 'iconTrailing' | 'ref'>;
  /** The "Copied" label's props. It's hidden at rest. */
  copiedLabelProps: React.ComponentPropsWithoutRef<'span'>;
  /** Whether the last copy succeeded less than five seconds ago. */
  isCopied: boolean;
  /** The props of the grid cell both labels share. */
  labelsProps: React.ComponentPropsWithoutRef<'span'> & {
    'data-copied'?: 'true';
  };
  /** The countdown sweep's props, which the template renders only while copied. */
  sweepProps: React.ComponentPropsWithRef<'span'>;
}
