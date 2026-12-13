'use client';

import { cx } from '@portfolio-utils/cx';

import { CircleAlertIcon } from '@dy/icons/react';
import { Icon, Typography } from '@dy/react';

import styles from './Field.module.css';
import type { FieldProps } from './Field.types';
import { useField } from './useField';

/**
 * The label, description and error message of one control, and their wiring.
 * TextField, Textarea and Select share it, and the control's look with it.
 * The label sets its own type, since Typography renders no `<label>`, and so
 * does the error, since Typography has no negative intent (contact, Token
 * gaps 2).
 */
export const Field = function Field({
  children,
  // Left undefined, there's no hint and no error, and the id is generated
  description,
  errorMessage,
  id,
  isOptional = false,
  label,
}: FieldProps) {
  const { controlProps, descriptionProps, errorProps, labelProps } = useField({
    description,
    errorMessage,
    id,
    isOptional,
  });

  return (
    <div className={cx('stack', styles.field)}>
      <div className={cx('stack', styles.header)}>
        <label {...labelProps} className={styles.label}>
          {label}
          {isOptional && <span className={styles.optional}> (optional)</span>}
        </label>
        {description !== undefined && (
          <Typography {...descriptionProps} intent="subtle" size="s">
            {description}
          </Typography>
        )}
      </div>
      {children(controlProps)}
      {errorMessage !== undefined && (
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
