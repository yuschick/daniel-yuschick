import { articles } from '@portfolio-content/articles';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ArticlePager } from './ArticlePager';

const [newer, older] = articles;

describe('ArticlePager', () => {
  it('names each link by its direction and its article (article D23)', () => {
    render(<ArticlePager newer={newer} older={older} />);

    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(
      [`Newer ${newer?.title ?? ''}`, `Older ${older?.title ?? ''}`],
    );
    expect(
      screen.getByRole('navigation', { name: 'More articles' }),
    ).toBeDefined();
  });

  it('leaves out a side with no article', () => {
    render(<ArticlePager older={older} />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
