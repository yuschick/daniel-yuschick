import { afterEach, describe, expect, it } from 'vitest';

import { readTokenColor } from './readTokenColor';

describe('readTokenColor', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should read a probe colored by the token, then remove it', () => {
    const container = document.createElement('div');
    document.body.append(container);

    // The test DOM doesn't resolve custom properties, so the probe's color is
    // the reference it was given.
    expect(readTokenColor({ container, token: '--dy-color-text-strong' })).toBe(
      'var(--dy-color-text-strong)',
    );
    expect(container.children).toHaveLength(0);
  });
});
