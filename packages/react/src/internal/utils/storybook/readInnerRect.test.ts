import { afterEach, describe, expect, it, vi } from 'vitest';

import { readInnerRect } from './readInnerRect';

describe('readInnerRect', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should move every edge in by the border', () => {
    const element = document.createElement('div');
    element.style.setProperty('border-block-start-width', '2px');
    // The test DOM has no layout engine, so the box is given.
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
      bottom: 70,
      height: 50,
      left: 10,
      right: 110,
      toJSON: () => '',
      top: 20,
      width: 100,
      x: 10,
      y: 20,
    });
    document.body.append(element);

    expect(readInnerRect(element)).toEqual({
      bottom: 68,
      left: 12,
      right: 108,
      top: 22,
    });
  });
});
