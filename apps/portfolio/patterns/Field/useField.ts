'use client';

import { useResolvedId } from '@portfolio-utils/useResolvedId';

import styles from './Field.module.css';
import type { UseFieldOptions, UseFieldReturn } from './Field.types';

/**
 * Field's wiring (RX-09): the ids, and the attributes that tie the label, the
 * description and the error to the control (A11Y-11).
 *
 * @returns The props for the control, its label, its description and its error.
 */
export function useField({
  description,
  errorMessage,
  id,
  isOptional = false,
}: UseFieldOptions): UseFieldReturn {
  const controlId = useResolvedId(id);
  const descriptionId = `${controlId}-description`;
  const errorId = `${controlId}-error`;
  // Only what renders, the description first
  const describedBy = [
    description !== undefined && descriptionId,
    errorMessage !== undefined && errorId,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    controlProps: {
      'aria-describedby': describedBy === '' ? undefined : describedBy,
      'aria-invalid': errorMessage === undefined ? undefined : 'true',
      className: styles.control,
      id: controlId,
      required: !isOptional,
    },
    descriptionProps: { id: descriptionId },
    errorProps: { id: errorId },
    labelProps: { htmlFor: controlId },
  };
}
