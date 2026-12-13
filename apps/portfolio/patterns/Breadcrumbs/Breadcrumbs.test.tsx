import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Breadcrumbs } from './Breadcrumbs';

const ancestors = [{ href: '/writing', label: 'Writing' }];

describe('Breadcrumbs', () => {
  it('ends with the current page', () => {
    render(<Breadcrumbs ancestors={ancestors} current="Books" />);

    expect(screen.getByText('Books').getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('/')).toBeDefined();
  });

  it('ends with its link, and no separator, without one (article, Changed)', () => {
    render(<Breadcrumbs ancestors={ancestors} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('/')).toBeNull();
  });
});
