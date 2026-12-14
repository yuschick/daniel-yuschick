'use client';

import { Icon } from '@package-components/Icon';
import { Field } from '@package-internal/components/Field';

import { ChevronDownIcon } from '@dy/icons/react';

import styles from './Select.module.css';
import type { SelectProps } from './Select.types';
import { useSelect } from './useSelect';

/**
 * A single choice from a short list: a native `<select>` with a label, an
 * optional description and an error message. The browser or the phone opens its
 * own picker, styled where the browser allows it.
 *
 * @example
 * <Select
 *   label="Subject"
 *   name="subject"
 *   options={[
 *     { label: 'Speaking', value: 'speaking' },
 *     { label: 'Writing', value: 'writing' },
 *   ]}
 * />
 */
export const Select = function Select({
  ref: externalRef,
  // Intentionally `undefined` by default: it starts empty (RX-03).
  defaultValue,
  // Intentionally `undefined` by default: there's no description (RX-03).
  description,
  // Intentionally `undefined` by default: the closed control is blank until
  // something is chosen (RX-03).
  emptyOptionText,
  // Intentionally `undefined` by default: the field is valid (RX-03).
  errorMessage,
  // Intentionally `undefined` by default: one is generated (RX-03).
  id,
  isOptional = false,
  label,
  options,
  // Intentionally `undefined` by default: the field is uncontrolled (RX-03).
  value,
  ...htmlAttributes
}: SelectProps) {
  const { getControlProps } = useSelect({
    defaultValue,
    externalRef,
    htmlAttributes,
    options,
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
      {(controlProps) => (
        <div className={styles.frame}>
          <select {...getControlProps(controlProps)}>
            {/* Always here, so an empty or unknown value never selects a real option (D13) */}
            <option hidden value="">
              {emptyOptionText}
            </option>
            {options.map((option) => (
              <option
                key={option.value}
                className={styles.option}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
          <span className={styles.chevron}>
            <Icon icon={ChevronDownIcon} size="m" />
          </span>
        </div>
      )}
    </Field>
  );
};
