import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useResolvedId } from './useResolvedId';

describe('useResolvedId', () => {
  it('returns the id it is given', () => {
    const { result } = renderHook(() => useResolvedId('email'));

    expect(result.current).toBe('email');
  });

  it('generates one that stays the same between renders', () => {
    const { rerender, result } = renderHook(() => useResolvedId());
    const generatedId = result.current;

    rerender();

    expect(generatedId).not.toBe('');
    expect(result.current).toBe(generatedId);
  });
});
