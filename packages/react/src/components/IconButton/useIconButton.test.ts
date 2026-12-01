import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIconButton } from './useIconButton';
import type {
  UseIconButtonOptions,
  UseIconButtonReturn,
} from './useIconButton.types';

function renderUseIconButton(options: Partial<UseIconButtonOptions> = {}) {
  return renderHook(() =>
    useIconButton({
      htmlAttributes: { 'aria-label': 'Close' },
      intent: 'brand',
      size: 'm',
      variant: 'filled',
      ...options,
    }),
  ).result.current;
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
  expected: 'true' | undefined;
  name: string;
  options: Partial<UseIconButtonOptions>;
}[] = [
  { expected: undefined, name: 'nothing set', options: {} },
  { expected: 'true', name: 'isDisabled', options: { isDisabled: true } },
  { expected: 'true', name: 'disabled', options: { disabled: true } },
  {
    expected: 'true',
    name: 'aria-disabled as a string',
    options: { ariaDisabled: 'true' },
  },
  {
    expected: undefined,
    name: 'isDisabled false over aria-disabled true',
    options: { ariaDisabled: 'true', isDisabled: false },
  },
  {
    expected: undefined,
    name: 'disabled false over aria-disabled true',
    options: { ariaDisabled: true, disabled: false },
  },
];

describe('useIconButton', () => {
  describe('resolving disabled through useInoperable', () => {
    it.each(DISABLED_CASES)(
      'sets aria-disabled for $name',
      ({ options, expected }) => {
        const { buttonProps } = renderUseIconButton(options);

        expect(buttonProps['aria-disabled']).toBe(expected);
        // Every case gets the click guard, enabled or not.
        expect(buttonProps.onClick).toBeTypeOf('function');
      },
    );

    it('never renders the native disabled attribute', () => {
      const { buttonProps } = renderUseIconButton({ disabled: true });

      expect(buttonProps['aria-disabled']).toBe('true');
      expect(buttonProps).not.toHaveProperty('disabled');
    });

    it('calls the consumer on click when enabled', () => {
      const onClick = vi.fn();
      const { event, preventDefault } = createClickEvent();
      const { buttonProps } = renderUseIconButton({ onClick });

      buttonProps.onClick?.(event);

      expect(onClick).toHaveBeenCalledExactlyOnceWith(event);
      expect(preventDefault).not.toHaveBeenCalled();
    });

    it('stops a click before the consumer when disabled', () => {
      const onClick = vi.fn();
      const { event, preventDefault, stopPropagation } = createClickEvent();
      const { buttonProps } = renderUseIconButton({
        isDisabled: true,
        onClick,
      });

      buttonProps.onClick?.(event);

      expect(onClick).not.toHaveBeenCalled();
      expect(preventDefault).toHaveBeenCalledOnce();
      expect(stopPropagation).toHaveBeenCalledOnce();
    });

    const GUARDED_HANDLERS = [
      'onClickCapture',
      'onDoubleClick',
      'onMouseDown',
      'onMouseUp',
      'onPointerDown',
      'onPointerUp',
    ] satisfies readonly (keyof UseIconButtonOptions)[];

    it.each(GUARDED_HANDLERS)(
      'passes %s through unchanged when enabled',
      (handlerName) => {
        const handler = vi.fn();
        const { buttonProps } = renderUseIconButton({ [handlerName]: handler });

        expect(buttonProps[handlerName]).toBe(handler);
      },
    );

    it.each(GUARDED_HANDLERS)('leaves %s out when disabled', (handlerName) => {
      const handler = vi.fn();
      const { buttonProps } = renderUseIconButton({
        isDisabled: true,
        [handlerName]: handler,
      });

      expect(buttonProps['aria-disabled']).toBe('true');
      expect(buttonProps[handlerName]).toBeUndefined();
    });

    it('still passes every other handler when disabled', () => {
      const onMouseEnter = vi.fn();
      const onPointerMove = vi.fn();
      const { buttonProps } = renderUseIconButton({
        htmlAttributes: { 'aria-label': 'Close', onMouseEnter, onPointerMove },
        isDisabled: true,
      });

      expect(buttonProps.onMouseEnter).toBe(onMouseEnter);
      expect(buttonProps.onPointerMove).toBe(onPointerMove);
    });
  });

  describe('resolving the icon size', () => {
    it.each([
      { buttonSize: 's', iconSize: 's' },
      { buttonSize: 'm', iconSize: 'm' },
      { buttonSize: 'l', iconSize: 'l' },
    ] satisfies readonly {
      buttonSize: UseIconButtonOptions['size'];
      iconSize: UseIconButtonReturn['iconProps']['size'];
    }[])(
      'uses Icon $iconSize for IconButton $buttonSize',
      ({ buttonSize, iconSize }) => {
        const { iconProps } = renderUseIconButton({ size: buttonSize });

        expect(iconProps).toEqual({ size: iconSize });
      },
    );
  });

  describe('merging props', () => {
    it('defaults type to button', () => {
      const { buttonProps } = renderUseIconButton();

      expect(buttonProps.type).toBe('button');
    });

    it('lets the consumer override type', () => {
      const { buttonProps } = renderUseIconButton({
        htmlAttributes: { 'aria-label': 'Close', type: 'submit' },
      });

      expect(buttonProps.type).toBe('submit');
    });

    it('passes aria-label through as the name', () => {
      const { buttonProps } = renderUseIconButton({
        htmlAttributes: { 'aria-label': 'Close dialog' },
      });

      expect(buttonProps['aria-label']).toBe('Close dialog');
    });

    it('passes aria-labelledby through as the name', () => {
      const { buttonProps } = renderUseIconButton({
        htmlAttributes: { 'aria-labelledby': 'dialog-title' },
      });

      expect(buttonProps['aria-labelledby']).toBe('dialog-title');
      expect(buttonProps['aria-label']).toBeUndefined();
    });

    it('passes the ref through', () => {
      const buttonRef = vi.fn();
      const { buttonProps } = renderUseIconButton({ buttonRef });

      expect(buttonProps.ref).toBe(buttonRef);
    });
  });

  describe('resolving classes', () => {
    it('resolves the root class from each prop', () => {
      const { buttonProps } = renderUseIconButton({
        intent: 'subtle',
        size: 'l',
        variant: 'ghost',
      });

      expect(buttonProps.className).toContain('icon-button');
      expect(buttonProps.className).toContain('intent-subtle');
      expect(buttonProps.className).toContain('size-l');
      expect(buttonProps.className).toContain('variant-ghost');
    });
  });
});
