import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only unmounts rendered hooks and components between tests
// on its own when the runner exposes `afterEach` as a global. Tests here
// import from 'vitest' explicitly, so do it by hand.
afterEach(() => {
  cleanup();
});

/**
 * jsdom has no ResizeObserver, and @dy/react's ScrollRegion, inside every
 * Table, needs one to render. This stand-in observes nothing. A test that
 * needs resizes to fire stubs its own with `vi.stubGlobal`, and
 * `vi.unstubAllGlobals` brings this one back.
 */
class ResizeObserverStandIn {
  disconnect() {}

  observe() {}

  unobserve() {}
}

globalThis.ResizeObserver ??= ResizeObserverStandIn;
