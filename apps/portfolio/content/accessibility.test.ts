import { describe, expect, it } from 'vitest';

import { accessibility } from './accessibility';
import { contactHref } from './contact-subjects';

const links = accessibility.body
  .flat()
  .filter((segment) => segment.kind === 'link');

describe('accessibility', () => {
  it('has the two prose links, in reading order (D3)', () => {
    expect(links).toEqual([
      {
        href: 'https://github.com/yuschick/daniel-yuschick',
        kind: 'link',
        label: 'open on GitHub',
      },
      {
        href: contactHref({ subject: 'accessibility' }),
        kind: 'link',
        label: 'email me',
      },
    ]);
  });

  it('has three body paragraphs (D4)', () => {
    expect(accessibility.body).toHaveLength(3);
  });
});
