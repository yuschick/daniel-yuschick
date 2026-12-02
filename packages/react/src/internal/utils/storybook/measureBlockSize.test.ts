import { afterEach, describe, expect, it } from 'vitest';

import { measureBlockSize } from './measureBlockSize';

/** @param styles - Inline styles for a box holding one label. */
const renderBox = (styles: Record<string, string>) => {
  const element = document.createElement('div');
  const content = document.createElement('span');
  for (const [property, value] of Object.entries(styles)) {
    element.style.setProperty(property, value);
  }
  content.style.setProperty('line-height', '21px');
  element.append(content);
  document.body.append(element);
  return { content, element };
};

describe('measureBlockSize', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should add the block padding and borders to the content line', () => {
    const box = renderBox({
      'border-block-end-width': '1px',
      'border-block-start-width': '1px',
      'border-style': 'solid',
      'min-block-size': '36px',
      'padding-block-end': '8px',
      'padding-block-start': '8px',
    });

    expect(measureBlockSize(box)).toBe(39);
  });

  it('should return the minimum block size when it is larger', () => {
    const box = renderBox({ 'min-block-size': '44px' });

    expect(measureBlockSize(box)).toBe(44);
  });
});
