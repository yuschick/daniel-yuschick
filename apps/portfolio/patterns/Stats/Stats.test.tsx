import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Stats } from './Stats';

describe('Stats', () => {
  it('reads each stat as one phrase, value first (speaking D11)', () => {
    render(<Stats stats={[{ label: 'Talks', value: 43 }]} />);

    expect(screen.getByRole('listitem').textContent).toBe('43 Talks');
  });

  it('reads a change as "1 to 3", with the arrow hidden (case-study D8)', () => {
    render(
      <Stats
        isInverse
        isStretched
        stats={[{ from: '1', label: 'Platforms', value: '3' }]}
      />,
    );

    const item = screen.getByRole('listitem');

    expect(item.textContent).toBe('1 to 3 Platforms');
    expect(
      item.querySelector('svg')?.closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });
});
