import { describe, expect, it } from 'vitest';

import { linkName } from './linkName';

describe('linkName', () => {
  it('starts with the visible text, then adds what the link points at', () => {
    expect(linkName({ context: 'Posti', label: 'Read the case study' })).toBe(
      'Read the case study: Posti',
    );
  });
});
