'use client';

import { Icon } from '@package-components/Icon';
import { Typography } from '@package-components/Typography';

import { CircleAlertIcon } from '@dy/icons/react';

import styles from './Field.module.css';
import type { FieldProps } from './Field.types';
import { useField } from './useField';

/**
 * The label, description and error message of one form control, and what
 * connects them. `children` gets the control's props and returns the native
 * control. Internal: TextField, Textarea and Select render it (D1).
 *
 * @example
 * <Field label="Email" description="Only to write back">
 *   {(controlProps) => <input {...controlProps} />}
 * </Field>
 */
export const Field = function Field({
  children,
  // Intentionally `undefined` by default: there's no description (RX-03).
  description,
  // Intentionally `undefined` by default: the field is valid (RX-03).
  errorMessage,
  // Intentionally `undefined` by default: one is generated (RX-03).
  id,
  isOptional = false,
  label,
}: FieldProps) {
  const {
    controlProps,
    descriptionProps,
    errorProps,
    hasDescription,
    hasError,
    labelProps,
  } = useField({ description, errorMessage, id, isOptional, label });

  return (
    <div className={styles.field}>
      <div className={styles.header}>
        <label {...labelProps} className={styles.label}>
          {label}
          {isOptional && <span className={styles.marker}> (optional)</span>}
        </label>
        {hasDescription && (
          <Typography {...descriptionProps} intent="subtle" size="s">
            {description}
          </Typography>
        )}
      </div>
      {children(controlProps)}
      {hasError && (
        <p {...errorProps} className={styles.error}>
          <span className={styles['error-icon']}>
            <Icon icon={CircleAlertIcon} size="s" />
          </span>
          <span className={styles['error-text']}>{errorMessage}</span>
        </p>
      )}
    </div>
  );
};
