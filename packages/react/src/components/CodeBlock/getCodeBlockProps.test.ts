import { describe, expect, it } from 'vitest';

import type { GetCodeBlockPropsOptions } from './CodeBlock.types';
import { CODE_TOKEN_ROLES } from './CodeBlock.types';
import { getCodeBlockProps } from './getCodeBlockProps';

const CODE = "  const name = 'Ada';\n\nrun();\n";

function renderCodeBlockProps(options: Partial<GetCodeBlockPropsOptions> = {}) {
  return getCodeBlockProps({
    ariaLabel: 'TSX code 3',
    code: CODE,
    htmlAttributes: {},
    ...options,
  });
}

describe('getCodeBlockProps', () => {
  it('gives the figure, the copy button and the region one name', () => {
    const { copyButtonProps, rootProps, scrollRegionProps } =
      renderCodeBlockProps();

    expect(rootProps['aria-label']).toBe('TSX code 3');
    expect(scrollRegionProps).toEqual({ 'aria-label': 'TSX code 3' });
    expect(copyButtonProps).toEqual({
      'aria-label': 'Copy: TSX code 3',
      copiedAriaLabel: 'Copied: TSX code 3',
      text: CODE,
      variant: 'ghost',
    });
  });

  it('gives each part its class, and keeps the code as it is on any page', () => {
    const { bodyProps, headerProps, preProps, rootProps } =
      renderCodeBlockProps();

    expect(rootProps.className).toContain('code-block');
    expect(headerProps.className).toContain('header');
    expect(bodyProps.className).toContain('body');
    expect(preProps.className).toContain('pre');
    expect(preProps.dir).toBe('ltr');
    expect(preProps.translate).toBe('no');
  });

  it('copies `code`, whatever `lines` say', () => {
    const { copyButtonProps } = renderCodeBlockProps({
      lines: [[{ role: 'plain', text: 'something else' }]],
    });

    expect(copyButtonProps.text).toBe(CODE);
  });

  it('has no lines to render without `lines`', () => {
    expect(renderCodeBlockProps().keyedLines).toBeUndefined();
  });

  it('keys each line by its position and each token by where it starts', () => {
    const { keyedLines } = renderCodeBlockProps({
      lines: [
        [
          { role: 'keyword', text: 'const' },
          { role: 'plain', text: ' answer ' },
          { role: 'punctuation', text: '=' },
        ],
        [{ role: 'plain', text: 'run()' }],
      ],
    });

    expect(keyedLines).toMatchObject([
      {
        key: 0,
        tokens: [
          { key: 0, role: 'keyword', text: 'const' },
          { key: 5, role: 'plain', text: ' answer ' },
          { key: 13, role: 'punctuation', text: '=' },
        ],
      },
      { key: 1, tokens: [{ key: 0, role: 'plain', text: 'run()' }] },
    ]);
  });

  it.each(CODE_TOKEN_ROLES.filter((role) => role !== 'plain'))(
    'gives a %s token the class of its role',
    (role) => {
      const { keyedLines } = renderCodeBlockProps({
        lines: [[{ role, text: 'token' }]],
      });

      expect(keyedLines?.[0]?.tokens[0]?.className).toContain(`role-${role}`);
    },
  );

  it('keeps a blank line, as a line with no tokens', () => {
    const { keyedLines } = renderCodeBlockProps({
      lines: [
        [{ role: 'plain', text: 'first' }],
        [],
        [{ role: 'plain', text: 'third' }],
      ],
    });

    expect(keyedLines?.map(({ key }) => key)).toEqual([0, 1, 2]);
    expect(keyedLines?.[1]?.tokens).toEqual([]);
  });

  it('gives two equal tokens on one line a key each', () => {
    const { keyedLines } = renderCodeBlockProps({
      lines: [
        [
          { role: 'punctuation', text: '(' },
          { role: 'punctuation', text: '(' },
        ],
      ],
    });

    expect(keyedLines?.[0]?.tokens.map(({ key }) => key)).toEqual([0, 1]);
  });

  it('drops an empty token, and never trims another', () => {
    const { keyedLines } = renderCodeBlockProps({
      lines: [
        [
          { role: 'plain', text: '' },
          { role: 'plain', text: '  ' },
          { role: 'string', text: '' },
          { role: 'string', text: "'a' " },
        ],
      ],
    });

    expect(
      keyedLines?.[0]?.tokens.map(({ key, text }) => ({ key, text })),
    ).toEqual([
      { key: 0, text: '  ' },
      { key: 2, text: "'a' " },
    ]);
  });

  it('keeps a native attribute on the root, beside its own', () => {
    const { rootProps } = renderCodeBlockProps({
      htmlAttributes: { id: 'example' },
    });

    expect(rootProps).toMatchObject({
      'aria-label': 'TSX code 3',
      id: 'example',
    });
    expect(rootProps.className).toContain('code-block');
  });
});
