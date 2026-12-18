import { createElement, Fragment, memo } from 'react';
import { describe, expect, it } from 'vitest';

import { describeChild } from './describeChild';

function NamedPart() {
  return null;
}

describe('describeChild', () => {
  it('quotes text', () => {
    expect(describeChild('Hello')).toBe('the text "Hello"');
  });

  it.each([
    [42, 'the number 42'],
    [BigInt(7), 'the number 7'],
  ])('names the number %s', (child, description) => {
    expect(describeChild(child)).toBe(description);
  });

  it.each([null, undefined, true, false])(
    'names %s as not an element',
    (child) => {
      expect(describeChild(child)).toBe('a value that isn’t an element');
    },
  );

  it('names a Fragment', () => {
    expect(describeChild(createElement(Fragment))).toBe('a Fragment');
  });

  it('names an intrinsic element by its tag', () => {
    expect(describeChild(createElement('div'))).toBe('<div>');
  });

  it('names a function component by its name', () => {
    expect(describeChild(createElement(NamedPart))).toBe('<NamedPart>');
  });

  it('falls back for an element whose type isn’t a function', () => {
    const MemoizedPart = memo(NamedPart);

    expect(describeChild(createElement(MemoizedPart))).toBe('an element');
  });
});
