import { describe, expect, it } from 'vitest';

import { getSkipLinkProps } from './getSkipLinkProps';

describe('getSkipLinkProps', () => {
  it.each(['#main', '#results'])('gives the Anchor the href %s', (href) => {
    const { anchorProps } = getSkipLinkProps({
      anchorAndHTMLAttributes: {},
      href,
    });

    expect(anchorProps.href).toBe(href);
  });

  it('fixes the look of the Anchor, and adds nothing else to it (D1)', () => {
    const { anchorProps } = getSkipLinkProps({
      anchorAndHTMLAttributes: {},
      href: '#main',
    });

    expect(anchorProps).toEqual({
      href: '#main',
      intent: 'brand',
      size: 's',
      variant: 'filled',
    });
  });

  it('keeps native attributes on the Anchor, not on the root (D2)', () => {
    const { anchorProps, rootProps } = getSkipLinkProps({
      anchorAndHTMLAttributes: { id: 'skip', lang: 'fi' },
      href: '#main',
    });

    expect(anchorProps).toMatchObject({
      href: '#main',
      id: 'skip',
      intent: 'brand',
      lang: 'fi',
    });
    expect(Object.keys(rootProps)).toEqual(['className']);
  });

  it('gives the root its class', () => {
    const { rootProps } = getSkipLinkProps({
      anchorAndHTMLAttributes: {},
      href: '#main',
    });

    expect(rootProps.className).toContain('skip-link');
  });
});
