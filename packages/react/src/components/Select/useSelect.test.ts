import type { FieldControlProps } from '@package-internal/components/Field';
import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { UseSelectOptions } from './Select.types';
import { useSelect } from './useSelect';

/** What Field gives a control that has a description and an error. */
const CONTROL_PROPS = {
  'aria-describedby': 'subject-description subject-error',
  'aria-invalid': 'true',
  className: 'control',
  id: 'subject',
  required: true,
} satisfies FieldControlProps;

const OPTIONS = [
  { label: 'Speaking', value: 'speaking' },
  { label: 'Writing', value: 'writing' },
];

/** Renders the hook and reads the `<select>`'s props from its latest render. */
const renderUseSelect = (options: Partial<UseSelectOptions> = {}) => {
  const { result } = renderHook(() =>
    useSelect({ htmlAttributes: {}, options: OPTIONS, ...options }),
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
  }) as React.ChangeEvent<HTMLSelectElement>;

describe('useSelect', () => {
  describe('attributes', () => {
    it("joins Field's class with its own", () => {
      const { readControlProps } = renderUseSelect();

      expect(readControlProps().className).toMatch(/^control \S*select\S*$/);
    });

    it('keeps a native attribute', () => {
      const { readControlProps } = renderUseSelect({
        htmlAttributes: { autoComplete: 'country', name: 'subject' },
      });

      expect(readControlProps()).toMatchObject({
        autoComplete: 'country',
        name: 'subject',
      });
    });

    it("lets Field's props win over an attribute of the same name (D10)", () => {
      // The types reject all of these but `name`, so only an untyped consumer
      // can pass them.
      const untypedAttributes = {
        'aria-describedby': 'elsewhere',
        'aria-invalid': 'false',
        id: 'elsewhere',
        name: 'subject',
        required: false,
      };
      const { readControlProps } = renderUseSelect({
        htmlAttributes: untypedAttributes,
      });

      expect(readControlProps()).toMatchObject({
        'aria-describedby': 'subject-description subject-error',
        'aria-invalid': 'true',
        id: 'subject',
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
      const { readControlProps } = renderUseSelect();

      expect(readControlProps().value).toBe('');
    });

    it('starts with defaultValue, which never reaches the element', () => {
      const { readControlProps } = renderUseSelect({
        defaultValue: 'writing',
      });

      expect(readControlProps().value).toBe('writing');
      expect(readControlProps()).not.toHaveProperty('defaultValue');
    });

    it('is the given value when controlled, an empty one included', () => {
      expect(
        renderUseSelect({ value: 'writing' }).readControlProps().value,
      ).toBe('writing');
      expect(renderUseSelect({ value: '' }).readControlProps().value).toBe('');
    });

    it('is empty when no option has the value, in both modes (D13)', () => {
      expect(
        renderUseSelect({ defaultValue: 'gardening' }).readControlProps().value,
      ).toBe('');
      expect(
        renderUseSelect({ value: 'gardening' }).readControlProps().value,
      ).toBe('');
    });

    it.each([
      { expected: 'writing', mode: 'uncontrolled', options: {} },
      {
        expected: 'speaking',
        mode: 'controlled',
        options: { value: 'speaking' },
      },
    ] satisfies {
      expected: string;
      mode: string;
      options: Partial<UseSelectOptions>;
    }[])(
      "runs the consumer's onChange once, after the state changes, when $mode",
      ({ expected, options }) => {
        const onChange = vi.fn();
        const onRead = vi.fn();
        const { readControlProps } = renderUseSelect({
          ...options,
          htmlAttributes: { onChange },
        });
        const event = createChangeEvent({ onRead, value: 'writing' });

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
      const externalRef = createRef<HTMLSelectElement>();
      const { readControlProps } = renderUseSelect({ externalRef });
      const { ref } = readControlProps();
      const select = document.createElement('select');

      if (typeof ref !== 'function') {
        throw new Error('Expected a ref callback.');
      }
      ref(select);

      expect(externalRef.current).toBe(select);
    });
  });
});
