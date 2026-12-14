'use client';

import { Field } from '@package-internal/components/Field';

import type { TextFieldProps } from './TextField.types';
import { useTextField } from './useTextField';

/**
 * A single-line text field: a native `<input>` with a label, an optional
 * description and an error message.
 *
 * @example
 * <TextField
 *   autoComplete="email"
 *   description="Only to write back"
 *   label="Email"
 *   name="email"
 *   type="email"
 * />
 */
export const TextField = function TextField({
  ref: externalRef,
  // Intentionally `undefined` by default: it starts empty (RX-03).
  defaultValue,
  // Intentionally `undefined` by default: there's no description (RX-03).
  description,
  // Intentionally `undefined` by default: the field is valid (RX-03).
  errorMessage,
  // Intentionally `undefined` by default: one is generated (RX-03).
  id,
  isOptional = false,
  label,
  type = 'text',
  // Intentionally `undefined` by default: the field is uncontrolled (RX-03).
  value,
  ...htmlAttributes
}: TextFieldProps) {
  const { getControlProps } = useTextField({
    defaultValue,
    externalRef,
    htmlAttributes,
    type,
    value,
  });

  return (
    <Field
      description={description}
      errorMessage={errorMessage}
      id={id}
      isOptional={isOptional}
      label={label}
    >
      {(controlProps) => <input {...getControlProps(controlProps)} />}
    </Field>
  );
};
