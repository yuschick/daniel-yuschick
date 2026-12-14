'use client';

import { Field } from '@package-internal/components/Field';

import type { TextareaProps } from './Textarea.types';
import { useTextarea } from './useTextarea';

/**
 * A multi-line text field: a native `<textarea>` with a label, an optional
 * description and an error message. It shows six lines at rest by default, and
 * grows with its text where the browser can.
 *
 * @example
 * <Textarea
 *   description="Dates and links help"
 *   errorMessage={errors.message}
 *   label="Message"
 *   name="message"
 * />
 */
export const Textarea = function Textarea({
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
  rows = 6,
  // Intentionally `undefined` by default: the field is uncontrolled (RX-03).
  value,
  ...htmlAttributes
}: TextareaProps) {
  const { getControlProps } = useTextarea({
    defaultValue,
    externalRef,
    htmlAttributes,
    rows,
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
      {(controlProps) => <textarea {...getControlProps(controlProps)} />}
    </Field>
  );
};
