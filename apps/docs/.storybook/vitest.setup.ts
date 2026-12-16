import { beforeEach } from 'vitest';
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
