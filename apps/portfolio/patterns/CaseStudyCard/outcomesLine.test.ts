import { describe, expect, it } from 'vitest';

import { outcomesLine } from './outcomesLine';

describe('outcomesLine', () => {
  it('joins the outcomes with middle dots', () => {
    expect(
      outcomesLine({ outcomes: ['2 major versions', '48 sprint releases'] }),
    ).toBe('2 major versions · 48 sprint releases');
  });

  it('leaves a single outcome as it is', () => {
    expect(outcomesLine({ outcomes: ['4 pilot projects'] })).toBe(
      '4 pilot projects',
    );
  });
});
