import { afterEach, describe, expect, it, vi } from 'vitest';

import { readTextRects } from './readTextRects';

describe('readTextRects', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should measure everything inside the element', () => {
    const element = document.createElement('p');
    element.textContent = 'Two lines';
    const rects = [{ top: 0 }, { top: 20 }];
    const selectNodeContents = vi.fn();
    // The test DOM has no layout engine, so the line boxes are given.
    vi.spyOn(document, 'createRange').mockReturnValue(
      Object.assign(new Range(), {
        getClientRects: () => rects,
        selectNodeContents,
      }),
    );

    expect(readTextRects(element)).toEqual(rects);
    expect(selectNodeContents).toHaveBeenCalledWith(element);
  });
});
