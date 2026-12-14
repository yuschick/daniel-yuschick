export interface FieldOwnProps {
  /** A short hint, above the control. Empty or only spaces counts as left out. */
  description?: string;
  /**
   * What's wrong and how to fix it. Giving one is what makes the field invalid
   * (D3).
   *
   * There's no error when it's `null`, `undefined`, a boolean, or a string
   * that's empty or only spaces. Anything else is one, so never pass an element
   * that may render nothing. Use phrasing content only, because it sits in a
   * `<p>`, and mostly text, because `aria-describedby` reads only its text.
   */
  errorMessage?: string | React.ReactNode;
  /** The control's id. One is generated when it's left out. */
  id?: string;
  /** Adds "(optional)" to the label and removes the native `required`. */
  isOptional?: boolean;
  /** The control's visible label and its accessible name. Never empty (D18). */
  label: string;
}

/**
 * What connects and styles the control. Spread it on the native element after
 * the consumer's attributes, so nothing overrides it (D4).
 */
export interface FieldControlProps {
  /** The ids of the description and then the error, only those that render. */
  'aria-describedby'?: string;
  'aria-invalid'?: 'true';
  /** The look every control shares. A control joins this class with its own. */
  className?: string;
  id: string;
  required: boolean;
}

export interface FieldProps extends FieldOwnProps {
  /** Renders the native control from the props Field gives it. */
  children: (controlProps: FieldControlProps) => React.ReactNode;
}

/** The native attributes Field sets or rules out, so no control accepts them (D10). */
export type FieldManagedAttribute =
  | 'aria-describedby'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-required'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'disabled'
  | 'id'
  | 'placeholder'
  | 'required'
  | 'role';

/** A control's value, controlled or not, never both (RX-07, D11). */
export type FieldValueProps =
  | {
      defaultValue?: never;
      /** The value of a controlled control. */
      value: string;
    }
  | {
      /** The value an uncontrolled control starts with and resets to. */
      defaultValue?: string;
      value?: never;
    };

/** The elements a control can be. */
export type FieldControlElement =
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface UseFieldOptions {
  description?: FieldOwnProps['description'];
  errorMessage?: FieldOwnProps['errorMessage'];
  id?: FieldOwnProps['id'];
  isOptional: NonNullable<FieldOwnProps['isOptional']>;
  label: FieldOwnProps['label'];
}

export interface UseFieldReturn {
  controlProps: FieldControlProps;
  descriptionProps: { id: string };
  errorProps: { id: string };
  /** Whether the description renders. */
  hasDescription: boolean;
  /** Whether the error renders, which is also what makes the control invalid. */
  hasError: boolean;
  labelProps: { htmlFor: string };
}

export type UseFieldValueOptions<T extends FieldControlElement> =
  FieldValueProps & {
    /** The consumer's ref to the control. */
    externalRef?: React.Ref<T>;
  };

export interface UseFieldValueReturn<T extends FieldControlElement> {
  onChange: React.ChangeEventHandler<T>;
  ref: React.RefCallback<T>;
  value: string;
}
