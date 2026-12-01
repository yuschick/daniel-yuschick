import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useInoperable } from './useInoperable';
import type {
  InoperableGuardedHandler,
  UseInoperableOptions,
} from './useInoperable.types';

function renderUseInoperable(options: UseInoperableOptions = {}) {
  return renderHook(() => useInoperable(options)).result.current;
}

function createClickEvent() {
  const preventDefault = vi.fn();
  const stopPropagation = vi.fn();
  // The handlers only touch these two methods, and a whole synthetic event
  // can't be built outside React's own event system. A pointer event is also a
  // mouse event, so one fake serves the click, mouse and pointer handlers.
  const event = {
    preventDefault,
    stopPropagation,
  } as unknown as React.PointerEvent<HTMLButtonElement>;
  return { event, preventDefault, stopPropagation };
}

const DISABLED_CASES: {
  expected: boolean;
  name: string;
  options: UseInoperableOptions;
}[] = [
  { expected: false, name: 'nothing set', options: {} },
  { expected: true, name: 'isDisabled', options: { isDisabled: true } },
  { expected: true, name: 'disabled', options: { disabled: true } },
  {
    expected: true,
    name: 'aria-disabled as a boolean',
    options: { ariaDisabled: true },
  },
  {
    expected: true,
    name: 'aria-disabled as a string',
    options: { ariaDisabled: 'true' },
  },
  {
    expected: false,
    name: 'aria-disabled as "false"',
    options: { ariaDisabled: 'false' },
  },
  {
    expected: false,
    name: 'isDisabled false over disabled true',
    options: { disabled: true, isDisabled: false },
  },
  {
    expected: false,
    name: 'isDisabled false over aria-disabled true',
    options: { ariaDisabled: 'true', isDisabled: false },
  },
  {
    expected: false,
    name: 'disabled false over aria-disabled true',
    options: { ariaDisabled: true, disabled: false },
  },
  {
    expected: true,
    name: 'isDisabled true over disabled false',
    options: { disabled: false, isDisabled: true },
  },
];

const GUARDED_HANDLERS = [
  'onClickCapture',
  'onDoubleClick',
  'onMouseDown',
  'onMouseUp',
  'onPointerDown',
  'onPointerUp',
] satisfies readonly InoperableGuardedHandler[];

describe('useInoperable', () => {
  describe('resolving disabled', () => {
    it.each(DISABLED_CASES)(
      'resolves $expected for $name',
      ({ options, expected }) => {
        const { inoperableProps, isDisabled } = renderUseInoperable(options);

        expect(isDisabled).toBe(expected);
        expect(inoperableProps['aria-disabled']).toBe(
          expected ? 'true' : undefined,
        );
      },
    );

    it('never returns the native disabled attribute', () => {
      const { inoperableProps } = renderUseInoperable({ disabled: true });

      expect(inoperableProps).not.toHaveProperty('disabled');
    });
  });

  describe('handling a click', () => {
    it('calls the consumer when enabled', () => {
      const onClick = vi.fn();
      const { event, preventDefault, stopPropagation } = createClickEvent();
      const { inoperableProps } = renderUseInoperable({ onClick });

      inoperableProps.onClick?.(event);

      expect(onClick).toHaveBeenCalledExactlyOnceWith(event);
      expect(preventDefault).not.toHaveBeenCalled();
      expect(stopPropagation).not.toHaveBeenCalled();
    });

    it('stops the event before the consumer when disabled', () => {
      const onClick = vi.fn();
      const { event, preventDefault, stopPropagation } = createClickEvent();
      const { inoperableProps } = renderUseInoperable({
        isDisabled: true,
        onClick,
      });

      inoperableProps.onClick?.(event);

      expect(onClick).not.toHaveBeenCalled();
      expect(preventDefault).toHaveBeenCalledOnce();
      expect(stopPropagation).toHaveBeenCalledOnce();
    });

    it('handles a click with no consumer', () => {
      const { event } = createClickEvent();
      const { inoperableProps } = renderUseInoperable();

      expect(inoperableProps.onClick).toBeTypeOf('function');
      expect(() => inoperableProps.onClick?.(event)).not.toThrow();
    });

    it('keeps the same click handler across renders', () => {
      const onClick = vi.fn();
      const { rerender, result } = renderHook(
        (options: UseInoperableOptions) => useInoperable(options),
        { initialProps: { onClick } },
      );
      const firstHandler = result.current.inoperableProps.onClick;
      expect(firstHandler).toBeTypeOf('function');

      rerender({ onClick });

      expect(result.current.inoperableProps.onClick).toBe(firstHandler);
    });

    it('replaces the click handler when the state changes', () => {
      const onClick = vi.fn();
      const { rerender, result } = renderHook(
        (options: UseInoperableOptions) => useInoperable(options),
        { initialProps: { isDisabled: false, onClick } },
      );
      const enabledHandler = result.current.inoperableProps.onClick;

      rerender({ isDisabled: true, onClick });

      expect(result.current.inoperableProps.onClick).not.toBe(enabledHandler);
    });
  });

  describe('guarding activation-derived handlers', () => {
    it.each(GUARDED_HANDLERS)(
      'passes %s through unchanged when enabled',
      (handlerName) => {
        const handler = vi.fn();
        const { event, preventDefault } = createClickEvent();
        const { inoperableProps } = renderUseInoperable({
          [handlerName]: handler,
        });

        expect(inoperableProps[handlerName]).toBe(handler);
        inoperableProps[handlerName]?.(event);
        expect(handler).toHaveBeenCalledExactlyOnceWith(event);
        expect(preventDefault).not.toHaveBeenCalled();
      },
    );

    it.each(GUARDED_HANDLERS)('leaves %s out when disabled', (handlerName) => {
      const handler = vi.fn();
      const { inoperableProps } = renderUseInoperable({
        isDisabled: true,
        [handlerName]: handler,
      });

      expect(inoperableProps[handlerName]).toBeUndefined();
      expect(handler).not.toHaveBeenCalled();
    });
  });
});
