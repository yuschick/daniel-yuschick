'use client';

import { useControllableState } from '@package-hooks/useControllableState';
import { useCallback } from 'react';

export interface UseDisclosureControlledOptions {
  defaultIsOpen?: never;
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
}

export interface UseDisclosureUncontrolledOptions {
  defaultIsOpen?: boolean;
  isOpen?: never;
  onIsOpenChange?: (isOpen: boolean) => void;
}

/** The same state rules as Disclosure's props: `isOpen` or `defaultIsOpen`, never both (RX-07). */
export type UseDisclosureOptions =
  UseDisclosureControlledOptions | UseDisclosureUncontrolledOptions;

export interface UseDisclosureReturn {
  close: () => void;
  isOpen: boolean;
  open: () => void;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
}

/**
 * The public store for a Disclosure (RX-09, D1). It holds state only, through
 * `useControllableState`, so `onIsOpenChange` fires in controlled and
 * uncontrolled use alike (RX-07).
 *
 * @param options - The open state, controlled or uncontrolled, and its change callback.
 * @returns The open state and stable functions that change it.
 */
export function useDisclosure({
  defaultIsOpen = false,
  isOpen,
  onIsOpenChange,
}: UseDisclosureOptions = {}): UseDisclosureReturn {
  const { setValue, value } = useControllableState({
    defaultValue: defaultIsOpen,
    onChange: onIsOpenChange,
    value: isOpen,
  });

  const setIsOpen = useCallback(
    (nextIsOpen: boolean) => {
      setValue(nextIsOpen);
    },
    [setValue],
  );
  const open = useCallback(() => {
    setValue(true);
  }, [setValue]);
  const close = useCallback(() => {
    setValue(false);
  }, [setValue]);
  const toggle = useCallback(() => {
    setValue((previousIsOpen) => !previousIsOpen);
  }, [setValue]);

  return { close, isOpen: value, open, setIsOpen, toggle };
}
