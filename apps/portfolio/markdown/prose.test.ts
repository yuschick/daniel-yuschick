import { describe, expect, it } from 'vitest';

import { prose } from './prose';

describe('prose', () => {
  it('joins the segments in order, with no separator', () => {
    expect(
      prose({
        paragraph: [
          { kind: 'text', text: 'Hello, ' },
          { kind: 'text', text: 'world.' },
        ],
      }),
    ).toBe('Hello, world.');
  });

  it('renders emphasis as *text*', () => {
    expect(
      prose({
        paragraph: [
          { kind: 'text', text: 'assistant ' },
          { kind: 'emphasis', text: 'to' },
          { kind: 'text', text: ' the web master' },
        ],
      }),
    ).toBe('assistant *to* the web master');
  });

  it('renders a link with an absolute destination', () => {
    expect(
      prose({
        paragraph: [
          { kind: 'text', text: 'See ' },
          { href: '/speaking', kind: 'link', label: 'my talks' },
          { kind: 'text', text: '.' },
        ],
      }),
    ).toBe('See [my talks](https://danielyuschick.com/speaking).');
  });

  it('escapes the text of every segment', () => {
    expect(
      prose({
        paragraph: [
          { kind: 'text', text: 'a_b ' },
          { kind: 'emphasis', text: '*' },
          { href: 'https://example.com/', kind: 'link', label: '[x]' },
        ],
      }),
    ).toBe('a\\_b *\\**[\\[x\\]](https://example.com/)');
  });

  it('escapes a block marker that starts a segment mid-line', () => {
    expect(
      prose({
        paragraph: [
          { kind: 'text', text: 'one ' },
          { kind: 'text', text: '- two' },
        ],
      }),
    ).toBe('one \\- two');
  });
});
