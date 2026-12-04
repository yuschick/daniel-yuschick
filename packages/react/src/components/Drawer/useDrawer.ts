'use client';

import { useControllableState } from '@package-hooks/useControllableState';
import { useCallback } from 'react';

export interface UseDrawerControlledOptions {
  defaultIsOpen?: never;
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
}

export interface UseDrawerUncontrolledOptions {
  defaultIsOpen?: boolean;
  isOpen?: never;
  onIsOpenChange?: (isOpen: boolean) => void;
}

/** The same state rules as Drawer's props: `isOpen` or `defaultIsOpen`, never both (RX-07). */
export type UseDrawerOptions =
  UseDrawerControlledOptions | UseDrawerUncontrolledOptions;

export interface UseDrawerReturn {
  close: () => void;
  isOpen: boolean;
  open: () => void;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
}

/**
 * The public store for a Drawer (RX-09, D16). It holds state only, through
 * `useControllableState`, so `onIsOpenChange` fires in controlled and
 * uncontrolled use alike (RX-07).
 *
 * @param options - The open state, controlled or uncontrolled, and its change callback.
 * @returns The open state and stable functions that change it.
 */
export function useDrawer({
  defaultIsOpen = false,
  isOpen,
  onIsOpenChange,
}: UseDrawerOptions = {}): UseDrawerReturn {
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
