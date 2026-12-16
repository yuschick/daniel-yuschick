import { afterEach, describe, expect, it, vi } from 'vitest';

import { matchScreenshot } from './matchScreenshot';

describe('matchScreenshot', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'dyMatchScreenshot');
  });

  it('should do nothing outside a test run', async () => {
    await expect(
      matchScreenshot({ element: document.body, name: 'body' }),
    ).resolves.toBeUndefined();
  });

  it('should pass the element and name to the test run', async () => {
    const dyMatchScreenshot = vi.fn(async () => {});
    Object.assign(globalThis, { dyMatchScreenshot });

    await matchScreenshot({ element: document.body, name: 'body' });

    expect(dyMatchScreenshot).toHaveBeenCalledWith({
      element: document.body,
      name: 'body',
    });
  });
});
