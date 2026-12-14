'use client';

import { useFieldValue } from '@package-internal/components/Field';
import type { FieldControlProps } from '@package-internal/components/Field';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Select.module.css';
import type { UseSelectOptions, UseSelectReturn } from './Select.types';

/**
 * Holds the field's value, controlled or not, and builds the `<select>`'s props.
 * Internal: not exported from `index.ts` (RX-09, D10).
 *
 * @param options - The value props, the choices, the consumer's ref and the remaining attributes.
 * @returns A function that turns Field's `controlProps` into the `<select>`'s finished props.
 */
export function useSelect({
  defaultValue,
  externalRef,
  htmlAttributes,
  options,
  value,
}: UseSelectOptions): UseSelectReturn {
  // An unknown value is the empty option's, or a form reset would select nothing
  // at all (D13).
  const resolveKnownValue = (candidate: string | undefined) =>
    options.find((option) => option.value === candidate)?.value ?? '';

  // The branch gives `useFieldValue` one side of its union, never both (RX-07).
  const valueProps = useFieldValue<HTMLSelectElement>(
    value === undefined
      ? { defaultValue: resolveKnownValue(defaultValue), externalRef }
      : { externalRef, value: resolveKnownValue(value) },
  );

  const getControlProps = ({
    className,
    ...fieldProps
  }: FieldControlProps): React.ComponentPropsWithRef<'select'> => {
    const internalProps = {
      ...valueProps,
      className: cx(className, styles.select),
    } satisfies React.ComponentPropsWithRef<'select'>;

    const mergedProps = mergeProps(internalProps, htmlAttributes);

    // Field's connections go last, so nothing overrides them (D10).
    return { ...mergedProps, ...fieldProps };
  };

  return { getControlProps };
}
