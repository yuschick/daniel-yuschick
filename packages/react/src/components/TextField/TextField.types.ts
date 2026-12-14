import type {
  FieldControlProps,
  FieldManagedAttribute,
  FieldOwnProps,
  FieldValueProps,
} from '@package-internal/components/Field';
import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

/**
 * The native types that are a plain line of text (D13).
 *
 * @default 'text'
 */
export const TEXT_FIELD_TYPES = [
  'email',
  'password',
  'search',
  'tel',
  'text',
  'url',
] as const satisfies readonly React.HTMLInputTypeAttribute[];
export type TextFieldType = (typeof TEXT_FIELD_TYPES)[number];

/** The native attributes TextField accepts, which go to the `<input>` (D5, D7). */
type TextFieldHTMLAttributes = SanitizedHTMLAttributes<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'size' | 'type' | 'value' | FieldManagedAttribute
>;

interface TextFieldBaseProps extends TextFieldHTMLAttributes, FieldOwnProps {
  /** A ref to the native `<input>`. */
  ref?: React.Ref<HTMLInputElement>;
  /**
   * What the field holds, which sets the keyboard a phone shows and what the
   * browser checks. A number that isn't counted, such as a code, is `text` with
   * `inputMode="numeric"` (D13).
   */
  type?: TextFieldType;
}

export type TextFieldProps = FieldValueProps & TextFieldBaseProps;

export interface UseTextFieldOptions {
  defaultValue?: TextFieldProps['defaultValue'];
  externalRef?: TextFieldProps['ref'];
  /** Everything the component doesn't destructure. */
  htmlAttributes: TextFieldHTMLAttributes;
  type: TextFieldType;
  value?: TextFieldProps['value'];
}

export interface UseTextFieldReturn {
  /** Turns what Field gives its control into the `<input>`'s finished props. */
  getControlProps: (
    controlProps: FieldControlProps,
  ) => React.ComponentPropsWithRef<'input'>;
}
