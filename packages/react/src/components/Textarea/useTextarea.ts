'use client';

import { useFieldValue } from '@package-internal/components/Field';
import type { FieldControlProps } from '@package-internal/components/Field';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Textarea.module.css';
import type { UseTextareaOptions, UseTextareaReturn } from './Textarea.types';

/**
 * Holds the field's value, controlled or not, and builds the `<textarea>`'s props.
 * Internal: not exported from `index.ts` (RX-09, D10).
 *
 * @param options - The value props, the rows, the consumer's ref and the remaining attributes.
 * @returns A function that turns Field's `controlProps` into the `<textarea>`'s finished props.
 */
export function useTextarea({
  defaultValue,
  externalRef,
  htmlAttributes,
  rows,
  value,
}: UseTextareaOptions): UseTextareaReturn {
  // The branch gives `useFieldValue` one side of its union, never both (RX-07).
  const valueProps = useFieldValue<HTMLTextAreaElement>(
    value === undefined
      ? { defaultValue, externalRef }
      : { externalRef, value },
  );

  const getControlProps = ({
    className,
    ...fieldProps
  }: FieldControlProps): React.ComponentPropsWithRef<'textarea'> => {
    const internalProps = {
      ...valueProps,
      className: cx(className, styles.textarea),
      rows,
    } satisfies React.ComponentPropsWithRef<'textarea'>;

    const mergedProps = mergeProps(internalProps, htmlAttributes);

    // Field's connections go last, so nothing overrides them (D10).
    return { ...mergedProps, ...fieldProps };
  };

  return { getControlProps };
}
