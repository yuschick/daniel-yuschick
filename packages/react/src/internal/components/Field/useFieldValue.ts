'use client';

import { useControllableState } from '@package-hooks/useControllableState';
import { useEventCallback } from '@package-hooks/useEventCallback';
import { useEventListener } from '@package-hooks/useEventListener';
import { useMergeRefs } from '@package-hooks/useMergeRefs';
import { useEffect, useRef } from 'react';

import type {
  FieldControlElement,
  UseFieldValueOptions,
  UseFieldValueReturn,
} from './Field.types';

/**
 * Holds a control's value, controlled or not (RX-07). React then always sets the
 * element's `value`, which breaks two things the browser did alone, so this puts
 * them back (D19): a form reset, and a value entered before hydration.
 *
 * The control chains the consumer's `onChange` after this one with `mergeProps`.
 *
 * @param options - The control's value props and the consumer's ref.
 * @returns The value, change handler and ref for the control's element.
 */
export function useFieldValue<T extends FieldControlElement>({
  defaultValue = '',
  externalRef,
  value: controlledValue,
}: UseFieldValueOptions<T>): UseFieldValueReturn<T> {
  const controlRef = useRef<T>(null);
  const mergedRef = useMergeRefs([externalRef, controlRef]);
  const { setValue, value } = useControllableState({
    defaultValue,
    value: controlledValue,
  });
  const isControlled = controlledValue !== undefined;

  const handleChange = (event: React.ChangeEvent<T>) => {
    setValue(event.currentTarget.value);
  };

  const adoptElementValue = useEventCallback(() => {
    if (controlRef.current && !isControlled) {
      setValue(controlRef.current.value);
    }
  });

  // Keeps what was entered before the page hydrated (RX-14).
  useEffect(() => {
    adoptElementValue();
  }, [adoptElementValue]);

  // Stable, so it reads the props from the latest render when its task runs.
  const restoreValue = useEventCallback(() => {
    if (!controlRef.current) {
      return;
    }
    const nextValue = isControlled ? value : defaultValue;
    setValue(nextValue);
    // The browser changed the element, which React can't see when its own value
    // stays the same.
    controlRef.current.value = nextValue;
  });

  useEventListener({
    eventName: 'reset',
    handler: (event) => {
      const form = controlRef.current?.form;
      if (!form || event.target !== form) {
        return;
      }
      // The browser resets the element after the event, so this waits for the
      // next task. By then every handler has had its chance to cancel it.
      setTimeout(() => {
        if (!event.defaultPrevented) {
          restoreValue();
        }
      });
    },
    // Sees the event even when a handler stops it from propagating.
    options: { capture: true },
  });

  return {
    onChange: handleChange,
    // `useMergeRefs` is only null when every ref is, and `controlRef` never is.
    ref: mergedRef as React.RefCallback<T>,
    value,
  };
}
