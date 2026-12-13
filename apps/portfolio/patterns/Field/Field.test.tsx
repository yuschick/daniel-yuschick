import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Field } from './Field';
import type { FieldOwnProps } from './Field.types';

function renderField(props: Partial<FieldOwnProps>) {
  render(
    <Field label="Email" {...props}>
      {(controlProps) => <input {...controlProps} />}
    </Field>,
  );

  return screen.getByRole<HTMLInputElement>('textbox');
}

/** The texts `aria-describedby` points to, in its order. */
function descriptionsOf(control: HTMLElement) {
  return (control.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent);
}

describe('Field', () => {
  it('names its control with the label, and requires an answer (D4)', () => {
    const control = renderField({});

    expect(screen.getByLabelText('Email')).toBe(control);
    expect(control.required).toBe(true);
    expect(control.hasAttribute('aria-describedby')).toBe(false);
    expect(control.hasAttribute('aria-invalid')).toBe(false);
  });

  it('says "(optional)" in the name and drops required (D4)', () => {
    const control = renderField({ isOptional: true });

    expect(screen.getByLabelText('Email (optional)')).toBe(control);
    expect(control.required).toBe(false);
  });

  it('is invalid when it has an error message, and described by it (D5)', () => {
    const control = renderField({ errorMessage: 'Enter your email' });

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(descriptionsOf(control)).toEqual(['Enter your email']);
  });

  it('is described by its description alone while it is valid', () => {
    const control = renderField({ description: 'Only to write back' });

    expect(control.hasAttribute('aria-invalid')).toBe(false);
    expect(descriptionsOf(control)).toEqual(['Only to write back']);
  });

  it('is described by its description, then its error', () => {
    const control = renderField({
      description: 'Only to write back',
      errorMessage: 'Enter your email',
    });

    expect(descriptionsOf(control)).toEqual([
      'Only to write back',
      'Enter your email',
    ]);
  });

  it('uses the id it is given', () => {
    const control = renderField({ id: 'email' });

    expect(control.id).toBe('email');
    expect(screen.getByLabelText('Email')).toBe(control);
  });
});
