import { afterEach, beforeEach, expect } from 'vitest';
import { commands } from 'vitest/browser';

import './matchScreenshot.ts';

declare module 'vitest/browser' {
  interface BrowserCommands {
    resetPointer: () => Promise<void>;
  }
}

// Stories also run in the Storybook UI, where `vitest/browser` doesn't exist, so
// they reach these through a global set only during a test run.
Object.assign(globalThis, { dyBrowserCommands: commands });

// Every story starts with nothing hovered, whichever one ran before it.
beforeEach(async () => {
  await commands.resetPointer();
});

/** The globals of the story a test rendered, which Storybook's Vitest plugin puts on its context. */
function readStoryGlobals(context: object): Record<string, unknown> | null {
  if (!('story' in context)) {
    return null;
  }
  const { story } = context;
  // A composed story is a function that carries its annotations.
  return typeof story === 'function' && 'globals' in story
    ? (story.globals as Record<string, unknown>)
    : null;
}

// Each project sets the colorScheme global, and the preview applies it to the
// root. If that ever stops, a project would check the other scheme twice and
// still pass, so every story confirms the scheme it rendered in.
afterEach((context) => {
  const globals = readStoryGlobals(context);
  if (globals) {
    expect(getComputedStyle(document.documentElement).colorScheme).toBe(
      globals.colorScheme,
    );
  }
});
