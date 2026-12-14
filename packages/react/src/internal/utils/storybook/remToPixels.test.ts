import { afterEach, describe, expect, it } from 'vitest';

import { remToPixels } from './remToPixels';

describe('remToPixels', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style');
  });

  it('should follow the root font size', () => {
    document.documentElement.style.fontSize = '20px';

    expect(remToPixels(1.5)).toBe(30);
  });
});
