import type {
  FieldControlProps,
  FieldManagedAttribute,
  FieldOwnProps,
  FieldValueProps,
} from '@package-internal/components/Field';
import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

export interface SelectOption {
  /** The option's visible text. Keep it short (D17). */
  label: string;
  /**
   * What the form sends and `onChange` reports. Each one is unique and never
   * empty: the empty one is Select's own, for no answer yet (D16).
   */
  value: string;
}

/**
 * The native attributes Select accepts, which go to the `<select>` (D5). React
 * gives a `<select>` no `placeholder`, so there's none to leave out.
 */
type SelectHTMLAttributes = SanitizedHTMLAttributes<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  | 'defaultValue'
  | 'multiple'
  | 'size'
  | 'value'
  | Exclude<FieldManagedAttribute, 'placeholder'>
>;

interface SelectBaseProps extends FieldOwnProps, SelectHTMLAttributes {
  /**
   * What the closed control shows until something is chosen, such as "Choose
   * one". It's never an answer, and it doesn't replace the label or the
   * description (D13).
   */
  emptyOptionText?: string;
  /**
   * The choices, in order. Each `value` is unique and never empty, because the
   * empty one is Select's own (D16).
   */
  options: SelectOption[];
  /** A ref to the native `<select>`. */
  ref?: React.Ref<HTMLSelectElement>;
}

export type SelectProps = FieldValueProps & SelectBaseProps;

export interface UseSelectOptions {
  defaultValue?: SelectProps['defaultValue'];
  externalRef?: SelectProps['ref'];
  /** Everything the component doesn't destructure. */
  htmlAttributes: SelectHTMLAttributes;
  options: SelectProps['options'];
  value?: SelectProps['value'];
}

export interface UseSelectReturn {
  /** Turns what Field gives its control into the `<select>`'s finished props. */
  getControlProps: (
    controlProps: FieldControlProps,
  ) => React.ComponentPropsWithRef<'select'>;
}
