'use client';

import { useResolvedId } from '@package-internal/hooks/useResolvedId';
import { logger } from '@package-internal/utils/logger';

import styles from './Field.module.css';
import type {
  FieldControlProps,
  UseFieldOptions,
  UseFieldReturn,
} from './Field.types';

const isBlank = (text: string) => text.trim() === '';

/** Whether a node is an error (D3). An element's own output can't be read. */
function isError(errorMessage: React.ReactNode): boolean {
  if (typeof errorMessage === 'string') {
    return !isBlank(errorMessage);
  }
  return (
    errorMessage !== null &&
    errorMessage !== undefined &&
    typeof errorMessage !== 'boolean'
  );
}

/**
 * Connects a control to its label, description and error, and decides which of
 * them render. Internal: not exported from `index.ts` (RX-09).
 *
 * @param options - Field's own props.
 * @returns The props for the control and for each part, and what renders.
 */
export function useField({
  description = '',
  errorMessage,
  id: externalId,
  isOptional,
  label,
}: UseFieldOptions): UseFieldReturn {
  const id = useResolvedId(externalId);
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const hasDescription = !isBlank(description);
  const hasError = isError(errorMessage);

  if (isBlank(label)) {
    // Throws in development and does nothing in production (D18).
    logger.error({
      message:
        'A field needs a label with text in it, because that’s the control’s only name.',
      scope: 'Field',
    });
  }

  const describedBy = [
    ...(hasDescription ? [descriptionId] : []),
    ...(hasError ? [errorId] : []),
  ].join(' ');

  const controlProps = {
    'aria-describedby': describedBy === '' ? undefined : describedBy,
    'aria-invalid': hasError ? 'true' : undefined,
    className: styles.control,
    id,
    required: !isOptional,
  } satisfies FieldControlProps;

  return {
    controlProps,
    descriptionProps: { id: descriptionId },
    errorProps: { id: errorId },
    hasDescription,
    hasError,
    labelProps: { htmlFor: id },
  };
}
