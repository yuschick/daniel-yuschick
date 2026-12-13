import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Quote } from './Quote';

describe('Quote', () => {
  it("doesn't call the article's own line a quotation (article D19)", () => {
    render(
      <Quote>
        <p>A line</p>
      </Quote>,
    );

    expect(screen.getByText('A line')).toBeDefined();
    expect(screen.queryByRole('blockquote')).toBeNull();
    expect(screen.queryByRole('figure')).toBeNull();
  });

  it('is a figure with its source when someone said it', () => {
    render(
      <Quote attribution="Bob Burns">
        <p>A line</p>
      </Quote>,
    );

    expect(screen.getByRole('blockquote').textContent).toBe('A line');
    expect(screen.getByRole('figure').textContent).toContain('Bob Burns');
  });
});
