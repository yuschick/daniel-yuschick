'use client';

import { Field } from '@portfolio-patterns/Field';
import { cx } from '@portfolio-utils/cx';

import { ChevronDownIcon } from '@dy/icons/react';
import { Icon } from '@dy/react';

import styles from './Select.module.css';
import type { SelectProps } from './Select.types';

/**
 * A single choice on the native `<select>`. The browser or the phone draws
 * its picker, styled where that's possible (contact, Select). With no default
 * value it starts on an empty choice, which isn't in the list and which
 * `required` turns away.
 */
export const Select = function Select({
  ref: externalRef,
  // Left undefined, it starts on the empty choice
  defaultValue,
  description,
  errorMessage,
  id,
  isOptional = false,
  label,
  options,
  ...htmlAttributes
}: SelectProps) {
  return (
    <Field
      description={description}
      errorMessage={errorMessage}
      id={id}
      isOptional={isOptional}
      label={label}
    >
      {(controlProps) => (
        <span className={styles.frame}>
          <select
            {...htmlAttributes}
            {...controlProps}
            className={cx(controlProps.className, styles.select)}
            defaultValue={defaultValue}
            ref={externalRef}
          >
            {defaultValue === undefined && <option hidden value="" />}
            {options.map((option) => (
              <option
                className={styles.option}
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
          <span className={styles.chevron}>
            <Icon icon={ChevronDownIcon} size="m" />
          </span>
        </span>
      )}
    </Field>
  );
};
