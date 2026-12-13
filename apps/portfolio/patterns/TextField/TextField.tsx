'use client';

import { Field } from '@portfolio-patterns/Field';

import type { TextFieldProps } from './TextField.types';

/**
 * A single-line field on the native `<input>`, with Field's label,
 * description and error (contact, TextField). `controlProps` comes after the
 * consumer's attributes, so nothing undoes the wiring.
 */
export const TextField = function TextField({
  ref: externalRef,
  description,
  errorMessage,
  id,
  isOptional = false,
  label,
  type = 'text',
  ...htmlAttributes
}: TextFieldProps) {
  return (
    <Field
      description={description}
      errorMessage={errorMessage}
      id={id}
      isOptional={isOptional}
      label={label}
    >
      {(controlProps) => (
        <input
          {...htmlAttributes}
          {...controlProps}
          ref={externalRef}
          type={type}
        />
      )}
    </Field>
  );
};
