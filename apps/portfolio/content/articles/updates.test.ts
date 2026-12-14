import { describe, expect, it } from 'vitest';

import { getDateModified, getLatestUpdate } from './updates';
import { sampleUpdates } from './updates.mock';

describe('getLatestUpdate', () => {
  it('is the newest update (article D27)', () => {
    expect(getLatestUpdate({ updates: sampleUpdates })?.date).toBe(
      '2026-12-14',
    );
    expect(
      getLatestUpdate({ updates: [...sampleUpdates].reverse() })?.date,
    ).toBe('2026-12-14');
  });

  it('is none for an article never updated', () => {
    expect(getLatestUpdate({})).toBeUndefined();
    expect(getLatestUpdate({ updates: [] })).toBeUndefined();
  });
});

describe('getDateModified', () => {
  it("is the newest update's date, or none (article D33)", () => {
    expect(getDateModified({ updates: sampleUpdates })).toBe('2026-12-14');
    expect(getDateModified({})).toBeUndefined();
  });
});
