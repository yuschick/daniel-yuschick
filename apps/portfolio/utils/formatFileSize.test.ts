import { describe, expect, it } from 'vitest';

import { formatFileSize } from './formatFileSize';

describe('formatFileSize', () => {
  it('writes whole decimal kilobytes below 1,000 KB', () => {
    expect(formatFileSize({ bytes: 64_091 })).toBe('64 KB');
    expect(formatFileSize({ bytes: 1_000 })).toBe('1 KB');
    expect(formatFileSize({ bytes: 999_499 })).toBe('999 KB');
  });

  it('writes megabytes to one decimal place from 1,000 KB', () => {
    expect(formatFileSize({ bytes: 999_500 })).toBe('1.0 MB');
    expect(formatFileSize({ bytes: 5_346_230 })).toBe('5.3 MB');
  });

  it('throws below 1,000 bytes', () => {
    expect(() => formatFileSize({ bytes: 999 })).toThrow(RangeError);
  });

  it('throws from 1,000,000,000 bytes', () => {
    expect(() => formatFileSize({ bytes: 1_000_000_000 })).toThrow(RangeError);
  });
});
