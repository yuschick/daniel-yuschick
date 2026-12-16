import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useButton } from './useButton';
import type { UseButtonOptions, UseButtonReturn } from './useButton.types';

function renderUseButton(options: Partial<UseButtonOptions> = {}) {
  return renderHook(() =>
    useButton({
      children: 'Send message',
      htmlAttributes: {},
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
  options: Partial<UseButtonOptions>;
}[] = [
  { expected: undefined, name: 'nothing set', options: {} },
  { expected: 'true', name: 'isDisabled', options: { isDisabled: true } },
  { expected: 'true', name: 'disabled', options: { disabled: true } },
  {
    expected: 'true',
    name: 'aria-disabled as a boolean',
    options: { ariaDisabled: true },
  },
  {
    expected: 'true',
    name: 'aria-disabled as a string',
    options: { ariaDisabled: 'true' },
  },
  {
    expected: undefined,
    name: 'aria-disabled as "false"',
    options: { ariaDisabled: 'false' },
  },
  {
    expected: undefined,
    name: 'isDisabled false over disabled true',
    options: { disabled: true, isDisabled: false },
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
  {
    expected: 'true',
    name: 'isDisabled true over disabled false',
    options: { disabled: false, isDisabled: true },
  },
];

const INOPERABLE_CASES: {
  name: string;
  options: Partial<UseButtonOptions>;
}[] = [
  { name: 'disabled', options: { isDisabled: true } },
  { name: 'pending', options: { isPending: true } },
  {
    name: 'pending with isDisabled false',
    options: { isDisabled: false, isPending: true },
  },
];

describe('useButton', () => {
  describe('resolving disabled', () => {
    it.each(DISABLED_CASES)(
      'sets aria-disabled for $name',
      ({ options, expected }) => {
        const { buttonProps } = renderUseButton(options);

        expect(buttonProps['aria-disabled']).toBe(expected);
      },
    );

    it('never renders the native disabled attribute', () => {
      const { buttonProps } = renderUseButton({ disabled: true });

      expect(buttonProps).not.toHaveProperty('disabled');
    });
  });

  describe('resolving pending', () => {
    it.each([
      { name: 'pending alone', options: {} },
      { name: 'isDisabled false', options: { isDisabled: false } },
      { name: 'isDisabled true', options: { isDisabled: true } },
    ] satisfies { name: string; options: Partial<UseButtonOptions> }[])(
      'is inoperable and busy with $name',
      ({ options }) => {
        const { buttonProps } = renderUseButton({
          ...options,
          isPending: true,
        });

        expect(buttonProps).toMatchObject({
          'aria-busy': 'true',
          'aria-disabled': 'true',
          'data-pending': 'true',
        });
        expect(buttonProps).not.toHaveProperty('disabled');
      },
    );

    it.each([
      { name: 'operable', options: {} },
      { name: 'only disabled', options: { isDisabled: true } },
    ] satisfies { name: string; options: Partial<UseButtonOptions> }[])(
      'sets no pending attributes when $name',
      ({ options }) => {
        const { buttonProps } = renderUseButton(options);

        expect(buttonProps).toMatchObject({
          'aria-busy': undefined,
          'data-pending': undefined,
        });
      },
    );

    it.each([true, false])(
      "drops the consumer's own attributes when isPending is %s",
      (isPending) => {
        // Not a typed prop (D83), but a consumer without types can still pass
        // them; `name` stands for the attributes that do pass through.
        const htmlAttributes = {
          'aria-busy': !isPending,
          'data-pending': 'consumer',
          name: 'send',
        };
        const { buttonProps } = renderUseButton({ htmlAttributes, isPending });

        expect(buttonProps).toMatchObject({
          'aria-busy': isPending ? 'true' : undefined,
          'data-pending': isPending ? 'true' : undefined,
          name: 'send',
        });
      },
    );
  });

  describe('resolving the layers', () => {
    it('renders only the resting layer with no pendingText while at rest', () => {
      const { pendingLayerProps, restingLayerProps } = renderUseButton();

      expect(pendingLayerProps).toBeNull();
      expect(restingLayerProps.className).toContain('layer-resting');
    });

    it('renders the pending layer with pendingText while at rest', () => {
      const { pendingLabel, pendingLayerProps } = renderUseButton({
        pendingText: 'Sending…',
      });

      expect(pendingLayerProps?.className).toContain('layer-pending');
      expect(pendingLabel).toBe('Sending…');
    });

    it.each([
      { expected: 'Sending…', pendingText: 'Sending…' },
      { expected: 'Send message', pendingText: undefined },
    ])(
      'renders both layers and labels the pending one $expected while pending',
      ({ expected, pendingText }) => {
        const { pendingLabel, pendingLayerProps, restingLayerProps } =
          renderUseButton({ isPending: true, pendingText });

        expect(pendingLayerProps?.className).toContain('layer-pending');
        expect(restingLayerProps.className).toContain('layer-resting');
        expect(pendingLabel).toBe(expected);
      },
    );

    it.each(['', '   '])(
      'treats a blank pendingText (%j) as unset',
      (pendingText) => {
        expect(renderUseButton({ pendingText }).pendingLayerProps).toBeNull();
        expect(
          renderUseButton({ isPending: true, pendingText }).pendingLabel,
        ).toBe('Send message');
      },
    );
  });

  describe('handling a click', () => {
    it('calls the consumer when enabled', () => {
      const onClick = vi.fn();
      const { event, preventDefault, stopPropagation } = createClickEvent();
      const { buttonProps } = renderUseButton({ onClick });

      buttonProps.onClick?.(event);

      expect(onClick).toHaveBeenCalledExactlyOnceWith(event);
      expect(preventDefault).not.toHaveBeenCalled();
      expect(stopPropagation).not.toHaveBeenCalled();
    });

    it.each(INOPERABLE_CASES)(
      'stops the event before the consumer when $name',
      ({ options }) => {
        const onClick = vi.fn();
        const { event, preventDefault, stopPropagation } = createClickEvent();
        const { buttonProps } = renderUseButton({ ...options, onClick });

        buttonProps.onClick?.(event);

        expect(onClick).not.toHaveBeenCalled();
        expect(preventDefault).toHaveBeenCalledOnce();
        expect(stopPropagation).toHaveBeenCalledOnce();
      },
    );

    it('handles a click with no consumer', () => {
      const { event } = createClickEvent();
      const { buttonProps } = renderUseButton();

      expect(buttonProps.onClick).toBeTypeOf('function');
      expect(() => buttonProps.onClick?.(event)).not.toThrow();
    });

    it('keeps the same click handler across renders', () => {
      const onClick = vi.fn();
      const { rerender, result } = renderHook(
        (options: UseButtonOptions) => useButton(options),
        {
          initialProps: {
            children: 'Button',
            htmlAttributes: {},
            intent: 'brand',
            onClick,
            size: 'm',
            variant: 'filled',
          },
        },
      );
      const firstHandler = result.current.buttonProps.onClick;
      expect(firstHandler).toBeTypeOf('function');

      rerender({
        children: 'Button',
        htmlAttributes: {},
        intent: 'brand',
        onClick,
        size: 'm',
        variant: 'filled',
      });

      expect(result.current.buttonProps.onClick).toBe(firstHandler);
    });
  });

  describe('guarding activation-derived handlers', () => {
    const GUARDED_HANDLERS = [
      'onClickCapture',
      'onDoubleClick',
      'onMouseDown',
      'onMouseUp',
      'onPointerDown',
      'onPointerUp',
    ] satisfies readonly (keyof UseButtonOptions)[];

    it.each(GUARDED_HANDLERS)(
      'passes %s through unchanged when enabled',
      (handlerName) => {
        const handler = vi.fn();
        const { event, preventDefault } = createClickEvent();
        const { buttonProps } = renderUseButton({ [handlerName]: handler });

        expect(buttonProps[handlerName]).toBe(handler);
        buttonProps[handlerName]?.(event);
        expect(handler).toHaveBeenCalledExactlyOnceWith(event);
        expect(preventDefault).not.toHaveBeenCalled();
      },
    );

    describe.each(INOPERABLE_CASES)('when $name', ({ options }) => {
      it.each(GUARDED_HANDLERS)('leaves %s out', (handlerName) => {
        const handler = vi.fn();
        const { buttonProps } = renderUseButton({
          ...options,
          [handlerName]: handler,
        });

        expect(buttonProps[handlerName]).toBeUndefined();
        expect(handler).not.toHaveBeenCalled();
      });
    });

    it.each(INOPERABLE_CASES)(
      'still passes every other handler when $name',
      ({ options }) => {
        const onAuxClick = vi.fn();
        const onContextMenu = vi.fn();
        const onMouseEnter = vi.fn();
        const onMouseMove = vi.fn();
        const onPointerCancel = vi.fn();
        const onPointerEnter = vi.fn();
        const onPointerLeave = vi.fn();
        const onTouchStart = vi.fn();
        const { buttonProps } = renderUseButton({
          htmlAttributes: {
            onAuxClick,
            onContextMenu,
            onMouseEnter,
            onMouseMove,
            onPointerCancel,
            onPointerEnter,
            onPointerLeave,
            onTouchStart,
          },
          ...options,
        });

        expect(buttonProps.onAuxClick).toBe(onAuxClick);
        expect(buttonProps.onContextMenu).toBe(onContextMenu);
        expect(buttonProps.onMouseEnter).toBe(onMouseEnter);
        expect(buttonProps.onMouseMove).toBe(onMouseMove);
        expect(buttonProps.onPointerCancel).toBe(onPointerCancel);
        expect(buttonProps.onPointerEnter).toBe(onPointerEnter);
        expect(buttonProps.onPointerLeave).toBe(onPointerLeave);
        expect(buttonProps.onTouchStart).toBe(onTouchStart);
      },
    );
  });

  describe('resolving the icon size', () => {
    it.each([
      { buttonSize: 's', iconSize: 's' },
      { buttonSize: 'm', iconSize: 'l' },
      { buttonSize: 'l', iconSize: 'l' },
    ] satisfies readonly {
      buttonSize: UseButtonOptions['size'];
      iconSize: UseButtonReturn['iconProps']['size'];
    }[])(
      'uses Icon $iconSize for Button $buttonSize',
      ({ buttonSize, iconSize }) => {
        const { iconProps } = renderUseButton({ size: buttonSize });

        expect(iconProps).toEqual({ size: iconSize });
      },
    );
  });

  describe('merging props', () => {
    it('defaults type to button', () => {
      const { buttonProps } = renderUseButton();

      expect(buttonProps.type).toBe('button');
    });

    it('lets the consumer override type', () => {
      const { buttonProps } = renderUseButton({
        htmlAttributes: { type: 'submit' },
      });

      expect(buttonProps.type).toBe('submit');
    });

    it('passes other attributes through', () => {
      const { buttonProps } = renderUseButton({
        htmlAttributes: { name: 'save' },
      });

      expect(buttonProps.name).toBe('save');
    });

    it('passes the ref through', () => {
      const buttonRef = vi.fn();
      const { buttonProps } = renderUseButton({ buttonRef });

      expect(buttonProps.ref).toBe(buttonRef);
    });
  });

  describe('resolving classes', () => {
    it('resolves the button class from each prop', () => {
      const { buttonProps } = renderUseButton({
        intent: 'subtle',
        size: 'l',
        variant: 'ghost',
      });

      expect(buttonProps.className).toContain('button');
      expect(buttonProps.className).toContain('intent-subtle');
      expect(buttonProps.className).toContain('size-l');
      expect(buttonProps.className).toContain('variant-ghost');
    });

    it('resolves the label class', () => {
      const { labelProps } = renderUseButton();

      expect(labelProps.className).toContain('label');
    });

    it('resolves the pending indicator class and nothing else', () => {
      const { pendingIndicatorProps } = renderUseButton({ isPending: true });

      expect(Object.keys(pendingIndicatorProps)).toEqual(['className']);
      expect(pendingIndicatorProps.className).toContain('pending-indicator');
    });
  });
});
