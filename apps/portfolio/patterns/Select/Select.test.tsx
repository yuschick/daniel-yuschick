import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Select } from './Select';

const options = [
  { label: 'Speaking', value: 'speaking' },
  { label: 'Writing', value: 'writing' },
];

describe('Select', () => {
  it('starts on an empty choice, which is hidden from the list and not an answer', () => {
    render(<Select label="Subject" options={options} />);

    const control = screen.getByLabelText<HTMLSelectElement>('Subject');

    expect(control.value).toBe('');
    expect(control.options[0]?.hidden).toBe(true);
    expect(control.options[0]?.text).toBe('');
    expect(control.validity.valueMissing).toBe(true);
    expect(
      screen.getAllByRole('option').map(({ textContent }) => textContent),
    ).toEqual(['Speaking', 'Writing']);
  });

  it('starts on its default value, with no empty choice', () => {
    render(<Select defaultValue="writing" label="Subject" options={options} />);

    const control = screen.getByLabelText<HTMLSelectElement>('Subject');

    expect(control.value).toBe('writing');
    expect(control.options).toHaveLength(2);
  });

  it('hides its chevron from assistive technology', () => {
    const { container } = render(<Select label="Subject" options={options} />);

    expect(
      container.querySelector('svg')?.closest('[aria-hidden="true"]'),
    ).toBeTruthy();
  });
});
