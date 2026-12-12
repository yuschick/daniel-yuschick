import { describe, expect, it } from 'vitest';

import { profileList } from './profileList';

describe('profileList', () => {
  it('lists each term with its value, a profile as an absolute link', () => {
    expect(
      profileList({
        items: [
          { term: 'Pronouns', value: 'He / Him' },
          {
            href: 'https://github.com/yuschick',
            term: 'GitHub',
            value: 'github.com/yuschick',
          },
        ],
      }),
    ).toBe(
      '- Pronouns: He / Him\n- GitHub: [github.com/yuschick](https://github.com/yuschick)',
    );
  });
});
