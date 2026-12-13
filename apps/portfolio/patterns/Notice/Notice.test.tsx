import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { Notice } from './Notice';

describe('Notice', () => {
  it('is a group named by its title, with no live role (D14)', () => {
    render(
      <Notice intent="negative" title="Your message didn’t send">
        <p>Please try again</p>
      </Notice>,
    );

    const notice = screen.getByRole('group', {
      name: 'Your message didn’t send',
    });

    expect(notice.hasAttribute('aria-live')).toBe(false);
    expect(notice.textContent).toContain('Please try again');
  });

  it('takes focus through its ref, and is not a tab stop', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Notice intent="positive" ref={ref} title="Your message made it">
        <p>Thanks</p>
      </Notice>,
    );

    const notice = screen.getByRole('group', { name: 'Your message made it' });

    ref.current?.focus();

    expect(document.activeElement).toBe(notice);
    expect(notice.tabIndex).toBe(-1);
  });
});
