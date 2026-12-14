import { afterEach, describe, expect, it, vi } from 'vitest';

import { COLOR_SCHEME_SCRIPT, isColorScheme } from './colorScheme';

/** Runs the script as the browser does, from an inline element in the page. */
function runScript() {
  const script = document.createElement('script');

  script.textContent = COLOR_SCHEME_SCRIPT;
  document.head.append(script);
  script.remove();
}

const readAttribute = () =>
  document.documentElement.getAttribute('data-color-scheme');

describe('COLOR_SCHEME_SCRIPT', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-color-scheme');
  });

  it.each(['dark', 'light'])('pins a saved %s theme', (scheme) => {
    window.localStorage.setItem('color-scheme', scheme);
    runScript();

    expect(readAttribute()).toBe(scheme);
  });

  it('follows the device when nothing valid is saved', () => {
    runScript();
    expect(readAttribute()).toBeNull();

    window.localStorage.setItem('color-scheme', 'sepia');
    runScript();
    expect(readAttribute()).toBeNull();
  });

  it('follows the device when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });

    runScript();
    expect(readAttribute()).toBeNull();
  });
});

describe('isColorScheme', () => {
  it('accepts only the two themes', () => {
    expect(isColorScheme('dark')).toBe(true);
    expect(isColorScheme('light')).toBe(true);
    expect(isColorScheme('light dark')).toBe(false);
    expect(isColorScheme(null)).toBe(false);
  });
});
