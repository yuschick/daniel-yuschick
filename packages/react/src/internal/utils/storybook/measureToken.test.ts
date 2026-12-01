import { afterEach, describe, expect, it, vi } from 'vitest';

import { measureToken } from './measureToken';

describe('measureToken', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('should lay out a probe sized by the token and return its width', () => {
    // The test DOM has no layout engine, so the probe's width is read from
    // the inline size it was given.
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
      function readProbeWidth(this: HTMLElement) {
        return this.style.inlineSize === 'var(--dy-size-icon-m)' ? 20 : 0;
      },
    );

    expect(
      measureToken({ container: document.body, token: '--dy-size-icon-m' }),
    ).toBe(20);
  });

  it('should remove the probe afterwards', () => {
    const container = document.createElement('div');
    document.body.append(container);

    measureToken({ container, token: '--dy-size-icon-m' });

    expect(container.children).toHaveLength(0);
  });
});
