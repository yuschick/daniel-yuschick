import { describe, expect, it } from 'vitest';

import { list } from './list';

describe('list', () => {
  it('renders one item per line', () => {
    expect(list({ items: ['Posti', '[Work](https://example.com)'] })).toBe(
      '- Posti\n- [Work](https://example.com)',
    );
  });

  it('indents an item’s later lines under it', () => {
    expect(list({ items: ['Row\n- Slides\n- Video'] })).toBe(
      '- Row\n  - Slides\n  - Video',
    );
  });

  it('renders nothing for no items', () => {
    expect(list({ items: [] })).toBe('');
  });
});
