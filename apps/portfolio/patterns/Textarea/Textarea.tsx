'use client';

import { Field } from '@portfolio-patterns/Field';
import { cx } from '@portfolio-utils/cx';

import styles from './Textarea.module.css';
import type { TextareaProps } from './Textarea.types';

/**
 * A multi-line field on the native `<textarea>`, six lines at rest, that
 * grows with its text where the browser can (contact, Textarea).
 */
export const Textarea = function Textarea({
  ref: externalRef,
  description,
  errorMessage,
  id,
  isOptional = false,
  label,
  rows = 6,
  ...htmlAttributes
}: TextareaProps) {
  return (
    <Field
      description={description}
      errorMessage={errorMessage}
      id={id}
      isOptional={isOptional}
      label={label}
    >
      {(controlProps) => (
        <textarea
          {...htmlAttributes}
          {...controlProps}
          className={cx(controlProps.className, styles.textarea)}
          ref={externalRef}
          rows={rows}
        />
      )}
    </Field>
  );
};
