import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('is a six-line textarea, named by its label', () => {
    render(<Textarea label="Message" name="message" />);

    const control = screen.getByLabelText<HTMLTextAreaElement>('Message');

    expect(control.tagName).toBe('TEXTAREA');
    expect(control.rows).toBe(6);
    expect(control.name).toBe('message');
    expect(control.required).toBe(true);
  });
});
