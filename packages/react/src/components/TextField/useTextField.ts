'use client';

import { useFieldValue } from '@package-internal/components/Field';
import type { FieldControlProps } from '@package-internal/components/Field';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './TextField.module.css';
import type {
  UseTextFieldOptions,
  UseTextFieldReturn,
} from './TextField.types';

/**
 * Holds the field's value, controlled or not, and builds the `<input>`'s props.
 * Internal: not exported from `index.ts` (RX-09, D10).
 *
 * @param options - The value props, the type, the consumer's ref and the remaining attributes.
 * @returns A function that turns Field's `controlProps` into the `<input>`'s finished props.
 */
export function useTextField({
  defaultValue,
  externalRef,
  htmlAttributes,
  type,
  value,
}: UseTextFieldOptions): UseTextFieldReturn {
  // The branch gives `useFieldValue` one side of its union, never both (RX-07).
  const valueProps = useFieldValue<HTMLInputElement>(
    value === undefined
      ? { defaultValue, externalRef }
      : { externalRef, value },
  );

  const getControlProps = ({
    className,
    ...fieldProps
  }: FieldControlProps): React.ComponentPropsWithRef<'input'> => {
    const internalProps = {
      ...valueProps,
      className: cx(className, styles['text-field']),
      type,
    } satisfies React.ComponentPropsWithRef<'input'>;

    const mergedProps = mergeProps(internalProps, htmlAttributes);

    // Field's connections go last, so nothing overrides them (D10).
    return { ...mergedProps, ...fieldProps };
  };

  return { getControlProps };
}
