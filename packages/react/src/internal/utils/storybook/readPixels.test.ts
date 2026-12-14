import { afterEach, describe, expect, it } from 'vitest';

import { readPixels } from './readPixels';

describe('readPixels', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should read a length as a number', () => {
    const element = document.createElement('div');
    element.style.setProperty('padding-top', '12.5px');
    document.body.append(element);

    expect(readPixels({ cssProperty: 'padding-top', element })).toBe(12.5);
  });

  it('should return NaN for a value that is not a length', () => {
    const element = document.createElement('div');
    document.body.append(element);

    expect(readPixels({ cssProperty: '--unset-property', element })).toBeNaN();
  });
});
