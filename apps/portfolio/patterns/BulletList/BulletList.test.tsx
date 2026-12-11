import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BulletList } from './BulletList';

const items = ['First point', 'Second point'];

describe('BulletList', () => {
  it('renders one list item per point, in order (work D7)', () => {
    const { container } = render(<BulletList items={items} />);
    const listItems = [...container.querySelectorAll('ul > li')];

    expect(listItems.map((item) => item.textContent)).toEqual(items);
  });

  it('keeps the list a list: no role override (A11Y-03)', () => {
    const { container } = render(<BulletList items={items} />);

    expect(container.querySelector('ul')?.hasAttribute('role')).toBe(false);
  });
});
