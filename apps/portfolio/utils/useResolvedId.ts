import { useId } from 'react';

/**
 * Returns the id it's given, or a stable generated one. A copy of
 * `@dy/react`'s internal `useResolvedId`, which isn't public API, as `cx` is
 * (RX-12). It goes when the fields are promoted (contact D3).
 *
 * @param externalId - The id the consumer gave, which always wins.
 * @returns The id to use.
 */
export function useResolvedId(externalId?: string): string {
  const internalId = useId();

  return externalId ?? internalId;
}
