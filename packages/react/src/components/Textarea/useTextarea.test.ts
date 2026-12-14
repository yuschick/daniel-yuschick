import type { FieldControlProps } from '@package-internal/components/Field';
import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { UseTextareaOptions } from './Textarea.types';
import { useTextarea } from './useTextarea';

/** What Field gives a control that has a description and an error. */
const CONTROL_PROPS = {
  'aria-describedby': 'message-description message-error',
  'aria-invalid': 'true',
  className: 'control',
  id: 'message',
  required: true,
} satisfies FieldControlProps;

/** Renders the hook and reads the `<textarea>`'s props from its latest render. */
const renderUseTextarea = (options: Partial<UseTextareaOptions> = {}) => {
  const { result } = renderHook(() =>
    useTextarea({ htmlAttributes: {}, rows: 6, ...options }),
  );
  return {
    readControlProps: (controlProps: FieldControlProps = CONTROL_PROPS) =>
      result.current.getControlProps(controlProps),
  };
};

/** A change event that says when the hook reads the new value from it. */
const createChangeEvent = ({
  onRead,
  value,
}: {
  onRead: () => void;
  value: string;
}) =>
  // The hook only reads `currentTarget.value`, and a whole synthetic event can't
  // be built outside React's own event system.
  ({
    currentTarget: {
      get value() {
        onRead();
        return value;
      },
    },
  }) as React.ChangeEvent<HTMLTextAreaElement>;

describe('useTextarea', () => {
  describe('attributes', () => {
    it("joins Field's class with its own", () => {
      const { readControlProps } = renderUseTextarea();

      expect(readControlProps().className).toMatch(/^control \S*textarea\S*$/);
    });

    it('sets the rows', () => {
      const { readControlProps } = renderUseTextarea({ rows: 3 });

      expect(readControlProps().rows).toBe(3);
    });

    it('keeps a native attribute', () => {
      const { readControlProps } = renderUseTextarea({
        htmlAttributes: { maxLength: 500, name: 'message' },
      });

      expect(readControlProps()).toMatchObject({
        maxLength: 500,
        name: 'message',
      });
    });

    it("lets Field's props win over an attribute of the same name (D10)", () => {
      // The types reject all of these but `name`, so only an untyped consumer
      // can pass them.
      const untypedAttributes = {
        'aria-describedby': 'elsewhere',
        'aria-invalid': 'false',
        id: 'elsewhere',
        name: 'message',
        required: false,
      };
      const { readControlProps } = renderUseTextarea({
        htmlAttributes: untypedAttributes,
      });

      expect(readControlProps()).toMatchObject({
        'aria-describedby': 'message-description message-error',
        'aria-invalid': 'true',
        id: 'message',
        required: true,
      });

      const validProps = readControlProps({
        ...CONTROL_PROPS,
        'aria-describedby': undefined,
        'aria-invalid': undefined,
      });

      expect(validProps['aria-describedby']).toBeUndefined();
      expect(validProps['aria-invalid']).toBeUndefined();
    });
  });

  describe('the value (RX-07)', () => {
    it('starts empty with neither value prop', () => {
      const { readControlProps } = renderUseTextarea();

      expect(readControlProps().value).toBe('');
    });

    it('starts with defaultValue, which never reaches the element', () => {
      const { readControlProps } = renderUseTextarea({
        defaultValue: 'See you there',
      });

      expect(readControlProps().value).toBe('See you there');
      expect(readControlProps()).not.toHaveProperty('defaultValue');
    });

    it('is the given value when controlled, an empty one included', () => {
      expect(
        renderUseTextarea({ value: 'See you there' }).readControlProps().value,
      ).toBe('See you there');
      expect(renderUseTextarea({ value: '' }).readControlProps().value).toBe(
        '',
      );
    });

    it.each([
      { expected: 'second', mode: 'uncontrolled', options: {} },
      { expected: 'first', mode: 'controlled', options: { value: 'first' } },
    ] satisfies {
      expected: string;
      mode: string;
      options: Partial<UseTextareaOptions>;
    }[])(
      "runs the consumer's onChange once, after the state changes, when $mode",
      ({ expected, options }) => {
        const onChange = vi.fn();
        const onRead = vi.fn();
        const { readControlProps } = renderUseTextarea({
          ...options,
          htmlAttributes: { onChange },
        });
        const event = createChangeEvent({ onRead, value: 'second' });

        act(() => {
          readControlProps().onChange?.(event);
        });

        expect(onChange).toHaveBeenCalledExactlyOnceWith(event);
        expect(onRead).toHaveBeenCalledBefore(onChange);
        expect(readControlProps().value).toBe(expected);
      },
    );
  });

  describe('ref (RX-02)', () => {
    it("gives the element to the consumer's ref", () => {
      const externalRef = createRef<HTMLTextAreaElement>();
      const { readControlProps } = renderUseTextarea({ externalRef });
      const { ref } = readControlProps();
      const textarea = document.createElement('textarea');

      if (typeof ref !== 'function') {
        throw new Error('Expected a ref callback.');
      }
      ref(textarea);

      expect(externalRef.current).toBe(textarea);
    });
  });
});
