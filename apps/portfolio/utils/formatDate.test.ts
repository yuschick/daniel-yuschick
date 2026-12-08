import { describe, expect, it } from 'vitest';

import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats numeric dates with a zero-padded day and month', () => {
    expect(formatDate({ iso: '2026-10-14', style: 'numeric' })).toBe(
      '14.10.2026',
    );
    expect(formatDate({ iso: '2026-01-05', style: 'numeric' })).toBe(
      '05.01.2026',
    );
  });

  it('formats medium dates with an unpadded day and a short month', () => {
    expect(formatDate({ iso: '2026-11-26', style: 'medium' })).toBe(
      '26 Nov 2026',
    );
    expect(formatDate({ iso: '2026-01-05', style: 'medium' })).toBe(
      '5 Jan 2026',
    );
  });

  it('abbreviates September as Sep', () => {
    expect(formatDate({ iso: '2026-09-17', style: 'medium' })).toBe(
      '17 Sep 2026',
    );
  });

  it('splits a date into its day and its month and year', () => {
    expect(formatDate({ iso: '2027-01-29', style: 'day' })).toBe('29');
    expect(formatDate({ iso: '2027-01-05', style: 'day' })).toBe('5');
    expect(formatDate({ iso: '2027-01-29', style: 'monthYear' })).toBe(
      'Jan 2027',
    );
  });
});
