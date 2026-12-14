import { describe, expect, it } from 'vitest';

import type { GetBlockquotePropsOptions } from './Blockquote.types';
import { getBlockquoteProps } from './getBlockquoteProps';

function renderBlockquoteProps(
  options: Partial<GetBlockquotePropsOptions> = {},
) {
  return getBlockquoteProps({
    attribution: undefined,
    htmlAttributes: {},
    ...options,
  });
}

describe('getBlockquoteProps', () => {
  it('makes a quotation of text with an attribution, which it trims', () => {
    const result = renderBlockquoteProps({ attribution: '  Bob Burns ' });

    expect(result).toMatchObject({
      attributionText: 'Bob Burns',
      rootElement: 'figure',
      textElement: 'blockquote',
    });
    expect(result.textProps['data-quotation']).toBe('true');
  });

  it.each([
    { attribution: undefined, name: 'no attribution' },
    { attribution: '', name: 'an empty attribution' },
    { attribution: ' \n ', name: 'an attribution of only spaces' },
  ])('makes a pulled line of text with $name', ({ attribution }) => {
    const result = renderBlockquoteProps({ attribution });

    expect(result.attributionText).toBeUndefined();
    expect(result.rootElement).toBe('div');
    expect(result.textElement).toBe('div');
    expect(result.textProps['data-quotation']).toBeUndefined();
  });

  it('passes other attributes to the root, beside its class', () => {
    const { rootProps, textProps } = renderBlockquoteProps({
      attribution: 'Bob Burns',
      htmlAttributes: { 'aria-describedby': 'note', id: 'quote', lang: 'fi' },
    });

    expect(rootProps).toMatchObject({
      'aria-describedby': 'note',
      id: 'quote',
      lang: 'fi',
    });
    expect(rootProps.className).toContain('blockquote');
    expect(textProps).not.toHaveProperty('id');
  });

  it.each([undefined, 'Bob Burns'])(
    'sets only a class on the root itself, with the attribution %s',
    (attribution) => {
      const { rootProps, textProps } = renderBlockquoteProps({ attribution });

      expect(Object.keys(rootProps)).toEqual(['className']);
      expect(textProps.className).toContain('text');
    },
  );
});
