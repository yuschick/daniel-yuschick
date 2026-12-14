import { afterEach, describe, expect, it } from 'vitest';

import { readBorderColor } from './readBorderColor';

describe('readBorderColor', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should read the block-start border color', () => {
    const element = document.createElement('div');
    element.style.setProperty('border-block-start-color', 'rgb(1, 2, 3)');
    document.body.append(element);

    expect(readBorderColor(element)).toBe('rgb(1, 2, 3)');
  });
});
