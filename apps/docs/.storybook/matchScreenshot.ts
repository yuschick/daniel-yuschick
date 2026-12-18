import { expect } from 'vitest';
import { commands, page, server } from 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    hasScreenshotReference: (name: string) => Promise<boolean>;
  }
}

// The top of the fluid range (390→1440), where every fluid token is at its
// largest and stops changing, so a screenshot doesn't depend on the default
// viewport.
const SCREENSHOT_VIEWPORT = { height: 900, width: 1440 };

// The name becomes part of a file name, so it stays plain.
const SCREENSHOT_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface MatchScreenshotOptions {
  element: Element;
  name: string;
}

/**
 * Compares `element` with its committed reference screenshot, at a fixed
 * viewport, with fonts loaded, nothing focused, animations finished and the
 * caret hidden. Without a reference for this platform it does nothing; see
 * `.storybook/screenshots.mjs`.
 */
async function matchScreenshot({ element, name }: MatchScreenshotOptions) {
  if (!SCREENSHOT_NAME.test(name)) {
    throw new Error(`Name the screenshot in kebab-case, not "${name}".`);
  }
  if (!(await commands.hasScreenshotReference(name))) {
    return;
  }
  const { viewport } = server.config.browser;
  await page.viewport(SCREENSHOT_VIEWPORT.width, SCREENSHOT_VIEWPORT.height);
  try {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    await document.fonts.ready;
    await expect.element(page.elementLocator(element)).toMatchScreenshot(name, {
      screenshotOptions: { animations: 'disabled', caret: 'hide' },
    });
  } finally {
    await page.viewport(viewport.width, viewport.height);
  }
}

// Stories also run in the Storybook UI, where `vitest/browser` doesn't exist, so
// they reach this through a global set only during a test run.
Object.assign(globalThis, { dyMatchScreenshot: matchScreenshot });
