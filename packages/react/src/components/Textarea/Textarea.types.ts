import type {
  FieldControlProps,
  FieldManagedAttribute,
  FieldOwnProps,
  FieldValueProps,
} from '@package-internal/components/Field';
import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

/** The native attributes Textarea accepts, which go to the `<textarea>` (D5, D7). */
type TextareaHTMLAttributes = SanitizedHTMLAttributes<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'cols' | 'defaultValue' | 'rows' | 'value' | FieldManagedAttribute
>;

interface TextareaBaseProps extends TextareaHTMLAttributes, FieldOwnProps {
  /** A ref to the native `<textarea>`. */
  ref?: React.Ref<HTMLTextAreaElement>;
  /**
   * The lines shown at rest. A whole number of 1 or more, as the native
   * attribute asks: nothing rounds or clamps another value, so browsers may
   * differ on one (D13).
   *
   * @default 6
   */
  rows?: number;
}

export type TextareaProps = FieldValueProps & TextareaBaseProps;

export interface UseTextareaOptions {
  defaultValue?: TextareaProps['defaultValue'];
  externalRef?: TextareaProps['ref'];
  /** Everything the component doesn't destructure. */
  htmlAttributes: TextareaHTMLAttributes;
  rows: NonNullable<TextareaProps['rows']>;
  value?: TextareaProps['value'];
}

export interface UseTextareaReturn {
  /** Turns what Field gives its control into the `<textarea>`'s finished props. */
  getControlProps: (
    controlProps: FieldControlProps,
  ) => React.ComponentPropsWithRef<'textarea'>;
}
