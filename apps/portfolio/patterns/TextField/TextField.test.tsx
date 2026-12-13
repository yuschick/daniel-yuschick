import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TextField } from './TextField';

describe('TextField', () => {
  it('is a text input by default', () => {
    render(<TextField label="Company" name="company" />);

    const control = screen.getByLabelText<HTMLInputElement>('Company');

    expect(control.type).toBe('text');
    expect(control.name).toBe('company');
  });

  it("passes the input's own attributes through", () => {
    render(
      <TextField
        autoComplete="email"
        label="Email"
        name="email"
        type="email"
      />,
    );

    const control = screen.getByLabelText<HTMLInputElement>('Email');

    expect(control.type).toBe('email');
    expect(control.autocomplete).toBe('email');
    expect(control.required).toBe(true);
  });
});
