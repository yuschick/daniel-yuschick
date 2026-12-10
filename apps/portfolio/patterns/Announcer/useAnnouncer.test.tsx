import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { AnnouncerContext } from './AnnouncerContext';
import { useAnnouncer } from './useAnnouncer';

describe('useAnnouncer', () => {
  it("returns Announcer's announcer", () => {
    const announcer = { announce: vi.fn() };
    function wrapper({ children }: { children: ReactNode }) {
      return <AnnouncerContext value={announcer}>{children}</AnnouncerContext>;
    }

    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    expect(result.current).toBe(announcer);
  });

  it('throws outside Announcer', () => {
    expect(() => renderHook(() => useAnnouncer())).toThrow(/Announcer/);
  });
});
