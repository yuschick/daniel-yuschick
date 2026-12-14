import type { FieldControlProps } from '@package-internal/components/Field';
import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { UseTextFieldOptions } from './TextField.types';
import { useTextField } from './useTextField';

/** What Field gives a control that has a description and an error. */
const CONTROL_PROPS = {
  'aria-describedby': 'email-description email-error',
  'aria-invalid': 'true',
  className: 'control',
  id: 'email',
  required: true,
} satisfies FieldControlProps;

/** Renders the hook and reads the `<input>`'s props from its latest render. */
const renderUseTextField = (options: Partial<UseTextFieldOptions> = {}) => {
  const { result } = renderHook(() =>
    useTextField({ htmlAttributes: {}, type: 'text', ...options }),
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
  }) as React.ChangeEvent<HTMLInputElement>;

describe('useTextField', () => {
  describe('attributes', () => {
    it("joins Field's class with its own", () => {
      const { readControlProps } = renderUseTextField();

      expect(readControlProps().className).toMatch(
        /^control \S*text-field\S*$/,
      );
    });

    it('sets the type', () => {
      const { readControlProps } = renderUseTextField({ type: 'email' });

      expect(readControlProps().type).toBe('email');
    });

    it('keeps a native attribute', () => {
      const { readControlProps } = renderUseTextField({
        htmlAttributes: { autoComplete: 'email', name: 'email' },
      });

      expect(readControlProps()).toMatchObject({
        autoComplete: 'email',
        name: 'email',
      });
    });

    it("lets Field's props win over an attribute of the same name (D10)", () => {
      // The types reject all of these but `name`, so only an untyped consumer
      // can pass them.
      const untypedAttributes = {
        'aria-describedby': 'elsewhere',
        'aria-invalid': 'false',
        id: 'elsewhere',
        name: 'email',
        required: false,
      };
      const { readControlProps } = renderUseTextField({
        htmlAttributes: untypedAttributes,
      });

      expect(readControlProps()).toMatchObject({
        'aria-describedby': 'email-description email-error',
        'aria-invalid': 'true',
        id: 'email',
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
      const { readControlProps } = renderUseTextField();

      expect(readControlProps().value).toBe('');
    });

    it('starts with defaultValue, which never reaches the element', () => {
      const { readControlProps } = renderUseTextField({
        defaultValue: 'me@example.com',
      });

      expect(readControlProps().value).toBe('me@example.com');
      expect(readControlProps()).not.toHaveProperty('defaultValue');
    });

    it('is the given value when controlled, an empty one included', () => {
      expect(
        renderUseTextField({ value: 'me@example.com' }).readControlProps()
          .value,
      ).toBe('me@example.com');
      expect(renderUseTextField({ value: '' }).readControlProps().value).toBe(
        '',
      );
    });

    it.each([
      { expected: 'second', mode: 'uncontrolled', options: {} },
      { expected: 'first', mode: 'controlled', options: { value: 'first' } },
    ] satisfies {
      expected: string;
      mode: string;
      options: Partial<UseTextFieldOptions>;
    }[])(
      "runs the consumer's onChange once, after the state changes, when $mode",
      ({ expected, options }) => {
        const onChange = vi.fn();
        const onRead = vi.fn();
        const { readControlProps } = renderUseTextField({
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
      const externalRef = createRef<HTMLInputElement>();
      const { readControlProps } = renderUseTextField({ externalRef });
      const { ref } = readControlProps();
      const input = document.createElement('input');

      if (typeof ref !== 'function') {
        throw new Error('Expected a ref callback.');
      }
      ref(input);

      expect(externalRef.current).toBe(input);
    });
  });
});
