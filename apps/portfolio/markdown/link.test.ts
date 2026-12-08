import { PLACEHOLDER_HREF } from '@portfolio-content/events';
import { describe, expect, it } from 'vitest';

import { absoluteUrl, link } from './link';

describe('absoluteUrl', () => {
  it('resolves an app route against the site URL', () => {
    expect(absoluteUrl({ href: '/speaking#invite' })).toBe(
      'https://danielyuschick.com/speaking#invite',
    );
  });

  it('keeps another site and a mailto: as they are', () => {
    expect(absoluteUrl({ href: 'https://github.com/yuschick' })).toBe(
      'https://github.com/yuschick',
    );
    expect(absoluteUrl({ href: 'mailto:hello@example.com' })).toBe(
      'mailto:hello@example.com',
    );
  });

  it('encodes parentheses and spaces', () => {
    expect(absoluteUrl({ href: '/a (b)' })).toBe(
      'https://danielyuschick.com/a%20%28b%29',
    );
  });
});

describe('link', () => {
  it('renders an absolute link', () => {
    expect(link({ href: '/work', label: 'All work' })).toBe(
      '[All work](https://danielyuschick.com/work)',
    );
  });

  it('keeps a mailto: link as it is', () => {
    expect(link({ href: 'mailto:hello@example.com', label: 'Email me' })).toBe(
      '[Email me](mailto:hello@example.com)',
    );
  });

  it('renders a placeholder as its plain text', () => {
    expect(link({ href: PLACEHOLDER_HREF, label: 'Slides' })).toBe('Slides');
  });

  it('escapes its label', () => {
    expect(link({ href: '/a', label: '[x]' })).toBe(
      '[\\[x\\]](https://danielyuschick.com/a)',
    );
  });
});
