import { describe, expect, it } from 'vitest';

import { readElement } from './readElement';

describe('readElement', () => {
  it('should return the node it was given', () => {
    const node: Element = document.createElement('div');

    expect(readElement({ node })).toBe(node);
  });

  it('should accept an element from another document', () => {
    const otherDocument = document.implementation.createHTMLDocument();
    const node = otherDocument.createElement('p');

    expect(readElement({ node })).toBe(node);
  });

  it.each([null, undefined])('should throw for %s', (node) => {
    expect(() => readElement({ node })).toThrow(
      'Expected an element to render.',
    );
  });

  it('should throw for an element that is not HTML, naming what was expected', () => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    expect(() => readElement({ description: 'the panel', node })).toThrow(
      'Expected the panel to render.',
    );
  });
});
