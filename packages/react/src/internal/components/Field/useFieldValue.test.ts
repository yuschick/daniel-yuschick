import { act, fireEvent, render } from '@testing-library/react';
import { createElement, createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FieldControlElement, UseFieldValueOptions } from './Field.types';
import { useFieldValue } from './useFieldValue';

const ELEMENTS = ['input', 'select', 'textarea'] as const;
type ElementName = (typeof ELEMENTS)[number];

const OPTIONS = ['', 'first', 'second', 'third'].map((value) =>
  createElement('option', { key: value, value }, value),
);

interface ControlProps {
  element: ElementName;
  options?: UseFieldValueOptions<FieldControlElement>;
}

/** A bare native control that holds its value as TextField, Textarea and Select do. */
function Control({ element, options }: ControlProps) {
  const controlProps = useFieldValue(options ?? {});
  return createElement(
    element,
    { 'aria-label': 'Control', ...controlProps },
    element === 'select' ? OPTIONS : undefined,
  );
}

interface FormProps extends ControlProps {
  onReset?: React.ReactEventHandler<HTMLFormElement>;
}

/** The control in a form with a reset button, next to another form. */
function Form({ element, onReset, options }: FormProps) {
  return createElement(
    'div',
    null,
    createElement(
      'form',
      { 'aria-label': 'Own', onReset },
      createElement(Control, { element, options }),
      createElement('button', { type: 'reset' }, 'Reset'),
    ),
    createElement('form', { 'aria-label': 'Other' }),
  );
}

/** A parent that accepts every change. */
function ControlledForm({ element }: { element: ElementName }) {
  const [value, setValue] = useState('first');
  return createElement(
    'div',
    {
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
      },
    },
    createElement(Form, { element, options: { value } }),
  );
}

const readControl = (container: HTMLElement) => {
  const control = container.querySelector<FieldControlElement>(
    '[aria-label="Control"]',
  );
  if (!control) {
    throw new Error("There's no control.");
  }
  return control;
};

const readForm = ({
  container,
  name,
}: {
  container: HTMLElement;
  name: string;
}) => {
  const form = container.querySelector<HTMLFormElement>(
    `form[aria-label="${name}"]`,
  );
  if (!form) {
    throw new Error(`There's no form ${name}.`);
  }
  return form;
};

const change = ({
  container,
  value,
}: {
  container: HTMLElement;
  value: string;
}) => {
  fireEvent.change(readControl(container), { target: { value } });
};

/** Runs the reset, then the task the hook waits for. */
const resetWith = (reset: () => void) => {
  act(() => {
    reset();
    vi.runAllTimers();
  });
};

const resetForm = (container: HTMLElement) => {
  resetWith(() => {
    readForm({ container, name: 'Own' }).reset();
  });
};

describe.each(ELEMENTS)('useFieldValue on <%s>', (element) => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('the value (RX-07)', () => {
    it('starts empty, and takes a change, when it has no value', () => {
      const { container } = render(createElement(Control, { element }));

      expect(readControl(container).value).toBe('');
      change({ container, value: 'second' });
      expect(readControl(container).value).toBe('second');
    });

    it('starts with defaultValue, and takes a change', () => {
      const { container } = render(
        createElement(Control, { element, options: { defaultValue: 'first' } }),
      );

      expect(readControl(container).value).toBe('first');
      change({ container, value: 'second' });
      expect(readControl(container).value).toBe('second');
    });

    it('shows a change its parent accepts', () => {
      const { container } = render(createElement(ControlledForm, { element }));

      change({ container, value: 'second' });

      expect(readControl(container).value).toBe('second');
    });

    it('keeps its value when the parent accepts no change', () => {
      const { container } = render(
        createElement(Control, { element, options: { value: 'first' } }),
      );

      change({ container, value: 'second' });

      expect(readControl(container).value).toBe('first');
    });
  });

  describe('a form reset (D19)', () => {
    it.each([
      [
        'the reset button',
        (container: HTMLElement) => {
          container
            .querySelector<HTMLButtonElement>('button[type="reset"]')
            ?.click();
        },
      ],
      [
        'form.reset()',
        (container: HTMLElement) => {
          readForm({ container, name: 'Own' }).reset();
        },
      ],
    ])('goes back to defaultValue with %s', (_name, reset) => {
      const { container, rerender } = render(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );
      change({ container, value: 'second' });

      resetWith(() => {
        reset(container);
      });
      expect(readControl(container).value).toBe('first');

      // The state went back too, so the next render doesn't undo the reset.
      rerender(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );
      expect(readControl(container).value).toBe('first');
      change({ container, value: 'third' });
      expect(readControl(container).value).toBe('third');
    });

    it('keeps defaultValue when nothing changed', () => {
      const { container } = render(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );

      resetForm(container);

      expect(readControl(container).value).toBe('first');
    });

    it('goes back to the defaultValue it has now', () => {
      const { container, rerender } = render(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );
      change({ container, value: 'second' });
      rerender(
        createElement(Form, { element, options: { defaultValue: 'third' } }),
      );
      expect(readControl(container).value).toBe('second');

      resetForm(container);

      expect(readControl(container).value).toBe('third');
    });

    it('does nothing when the event was canceled', () => {
      const { container } = render(
        createElement(Form, {
          element,
          options: { defaultValue: 'first' },
          onReset: (event) => {
            event.preventDefault();
          },
        }),
      );
      change({ container, value: 'second' });

      resetForm(container);

      expect(readControl(container).value).toBe('second');
    });

    it('works when a handler stops the event from propagating', () => {
      const { container } = render(
        createElement(Form, {
          element,
          options: { defaultValue: 'first' },
          onReset: (event) => {
            event.stopPropagation();
          },
        }),
      );
      change({ container, value: 'second' });

      resetForm(container);

      expect(readControl(container).value).toBe('first');
    });

    it("ignores another form's reset", () => {
      const { container } = render(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );
      change({ container, value: 'second' });

      resetWith(() => {
        readForm({ container, name: 'Other' }).reset();
      });

      expect(readControl(container).value).toBe('second');
    });

    it('keeps showing the value of a controlled control', () => {
      const { container } = render(createElement(ControlledForm, { element }));
      change({ container, value: 'second' });

      resetForm(container);

      expect(readControl(container).value).toBe('second');
    });

    it('does nothing once the control is gone', () => {
      const { container, unmount } = render(
        createElement(Form, { element, options: { defaultValue: 'first' } }),
      );
      const control = readControl(container);
      change({ container, value: 'second' });

      resetWith(() => {
        readForm({ container, name: 'Own' }).reset();
        unmount();
        control.value = 'third';
      });

      expect(control.value).toBe('third');
    });
  });

  describe('a value from before hydration (RX-14, D19)', () => {
    const hydrate = (options?: ControlProps['options']) => {
      const ui = createElement(Control, { element, options });
      const container = document.createElement('div');
      container.innerHTML = renderToString(ui);
      document.body.append(container);
      readControl(container).value = 'second';
      const { rerender } = render(ui, { container, hydrate: true });
      rerender(ui);
      return container;
    };

    it('is kept by an uncontrolled control, and the next change too', () => {
      const container = hydrate();

      expect(readControl(container).value).toBe('second');
      change({ container, value: 'third' });
      expect(readControl(container).value).toBe('third');
    });

    it('wins over defaultValue, except in a <textarea>', () => {
      const container = hydrate({ defaultValue: 'first' });

      // React itself rewrites a `<textarea>` with a defaultValue on hydration.
      expect(readControl(container).value).toBe(
        element === 'textarea' ? 'first' : 'second',
      );
    });
  });

  describe('refs (RX-02)', () => {
    it('gives the element to a ref object and takes it back', () => {
      const externalRef = createRef<FieldControlElement>();
      const { container, unmount } = render(
        createElement(Control, { element, options: { externalRef } }),
      );

      expect(externalRef.current).toBe(readControl(container));
      unmount();
      expect(externalRef.current).toBeNull();
    });

    it('gives the element to a ref callback, and still resets', () => {
      const externalRef = vi.fn();
      const { container } = render(
        createElement(Form, {
          element,
          options: { defaultValue: 'first', externalRef },
        }),
      );

      expect(externalRef).toHaveBeenCalledWith(readControl(container));
      change({ container, value: 'second' });
      resetForm(container);
      expect(readControl(container).value).toBe('first');
    });
  });
});
