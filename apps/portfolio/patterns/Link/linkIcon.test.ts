import { describe, expect, it } from 'vitest';

import { ArrowRightIcon, ArrowUpRightIcon } from '@dy/icons/react';

import { linkIcon } from './linkIcon';

describe('linkIcon', () => {
  it('gives another site the up-right arrow, whatever icon is passed', () => {
    expect(
      linkIcon({ href: 'https://github.com/yuschick', icon: ArrowRightIcon }),
    ).toBe(ArrowUpRightIcon);
  });

  it('gives a mailto: link no icon', () => {
    expect(
      linkIcon({ href: 'mailto:hello@example.com', icon: ArrowRightIcon }),
    ).toBeUndefined();
  });

  it.each(['#', '#invite'])('gives the fragment %s no icon', (href) => {
    expect(linkIcon({ href, icon: ArrowRightIcon })).toBeUndefined();
  });

  it('gives a link to this site the icon its pattern passes', () => {
    expect(linkIcon({ href: '/work/posti', icon: ArrowRightIcon })).toBe(
      ArrowRightIcon,
    );
    expect(linkIcon({ href: '/work/posti' })).toBeUndefined();
  });
});
